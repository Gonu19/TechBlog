---
title: UNIX V6 read() 경로 분석
summary: read() 한 번이 fd → 열린 파일 → inode → 디스크 블록 → 버퍼 캐시를 거쳐 디스크까지 가는 길을 UNIX V6 커널 소스로 따라간 분석
period: '2026.11'
role: 운영체제 과목 개인 과제
stack: [C, UNIX V6]
github: https://github.com/Gonu19/unix-v6-read-path-analysis
featured: false
order: 2
---

사용자 프로그램이 `read(fd, buf, n)` 을 한 번 부르면 커널 안에서 무슨 일이 일어나는지,
UNIX V6 소스를 행 번호 단위로 따라갔다. 소스와 행 번호는
[Lions' Commentary on UNIX 6th Edition](https://warsus.github.io/lions-/) 을 따른다.
보고서 전문은 저장소의 `report.md` 에 있다.

## 왜 이 주제였나

백엔드 서버도 결국 파일과 소켓을 읽고 쓰는 프로그램이다. "Too many open files",
"write 는 성공했는데 장애 후 데이터가 없다", "I/O 대기 중인 프로세스가 kill 로도 안 죽는다" 같은 문제는
모두 커널의 파일 I/O 경로에서 나온다. 현대 리눅스는 이 경로를 처음부터 끝까지 따라가기엔 너무 크지만,
V6 는 같은 구조를 수백 줄 안에 담고 있다.

## 분석 범위

```
부팅:  main() → binit() (버퍼 캐시 준비) / iinit() (루트 파일시스템 준비)
읽기:  read() → rdwr() → getf()  fd → file
                       → readi() file → inode → 블록
                           → bmap()   논리 블록 → 물리 블록
                           → bread() → getblk() 캐시 조회 / iowait() → sleep()
                           → brelse() 버퍼 반납
```

- 핵심 자료구조 넷: `struct user`, `struct file`, `struct inode`, `struct buf`
- `getblk()` 을 가장 자세히 봤다: 캐시 히트, 빈 버퍼 없음, LRU 교체, 더티 버퍼, 재배치
- 마지막에 `read(3, buf, 100)` 한 번을 가정하고, 캐시 히트 블록과 미스 블록이 각각 어떤 단계를 거치는지 처음부터 끝까지 따라갔다

## 눈여겨본 것

- **lost wakeup 과 `spl6()`.** 버퍼가 바쁜지 확인한 직후, 잠들기 직전에 디스크 인터럽트가 끼어들어 먼저 깨우면 프로세스는 아무도 깨워 주지 않는 잠에 빠진다. 인터럽트를 막고 "검사 → 잠들기"를 한 덩어리로 만든다.
- **깨어나면 처음부터 다시 확인한다 (`goto loop`).** `wakeup()` 은 같은 채널을 전부 깨우므로 깨어났다고 조건이 만족된 게 아니다. 지금 조건 변수를 `while (!cond) wait();` 로 기다리는 이유와 같다.
- **반납해도 내용은 지우지 않는다.** `brelse()` 는 버퍼를 가용 리스트 맨 뒤에 돌려놓을 뿐이라, 다음 요청에서 그대로 캐시가 된다. 15칸짜리 캐시로도 자주 쓰는 블록을 붙잡아 둔다.

## 백엔드 개발 관점에서 얻은 것

| V6 코드 | 지금 만나는 것 |
|---|---|
| `u_ofile[NOFILE]` | Too many open files — 소켓도 fd 라서 동시 커넥션 수가 곧 fd 수다 |
| `getblk` / `brelse` 의 LRU | 페이지 캐시, DB 버퍼 풀, Redis — 고정 크기 캐시 + LRU + 반납해도 내용 유지 |
| `B_DELWRI` | write-back 과 fsync — write() 성공은 디스크 기록이 아니다. DB 가 커밋 때 WAL 을 fsync 하는 이유 |
| `sleep(PRIBIO)` 음수 우선순위 | 리눅스 D 상태 — 디스크·NFS 장애 때 kill -9 도 안 듣는 프로세스의 원형 |
| `spl6()` / `spl0()` | 락과 임계 구역 — 단일 CPU 에선 인터럽트만 막으면 됐다 |
