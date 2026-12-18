---
title: 어흥! 색에 속지 마
summary: 글자의 뜻과 색이 다른 스트루프 효과를 30초 게임으로 만든 학교 동아리 페스티벌 부스용 웹 게임 — 랭킹과 인증샷 QR 까지
period: '2026.09'
role: 6인 팀 프로젝트 · 백엔드 서버 (Controller · Service · DTO · 예외 처리) 담당
stack: [Java, Spring Boot, JPA, MySQL, TiDB, Render]
github: https://github.com/rohdaeyoung/stroop-game
demo: https://stroop-game.onrender.com
featured: false
order: 5
---

"빨강"이라는 글자가 파란색으로 쓰여 있을 때, 글자의 **색**을 골라야 한다. 손가락은 자꾸 '빨강'으로 간다.
속도, 콤보, 점점 짧아지는 제한시간 — 색에 속지 않고 몇 점까지 갈 수 있나.

## 팀과 내 역할

- 학교 동아리 페스티벌 부스를 꾸미려고 만든 게임이다
- 기간: 2026-09-11 ~ 09-22, 09-16 배포
- 팀 6명: 프론트 4명(디자인 시스템 · 온보딩 · 게임 엔진 · 결과/랭킹), 백엔드 2명(DB·도메인 / 서버)
- **나: 백엔드 서버** — `api/**`, `global/**` (Controller · Service · DTO · 예외 처리)
- 협업 규칙: 폴더 소유권을 나눠 충돌을 구조적으로 막고, main 직접 push 금지 · PR 리뷰 1명 승인 후 merge

## 내가 만든 것

- **인증샷 5분 임시 보관 API**, 그리고 **QR 로 여는 인증샷 확인 화면** — 부스에서 찍은 사진을 QR 로 받아 가게
- 랭킹: **동점자 순위를 랭킹 목록과 같은 기준으로 계산** (화면마다 순위가 달라 보이던 문제)
- 닉네임 검증: 한글·영문·숫자만, 자음·모음 단독 제외 — 프론트와 같은 정규식으로 맞춤
- 헬스 체크 API, CORS 허용 주소 환경변수화
- 문서: 게임 규칙 확정(모드 비율 · 색 · 성공 기준 · 서버 검증 범위), PRD, AI 작업 규칙 `AGENTS.md`

## 배포 구조

```
아이패드 브라우저
   │ https://stroop-game.onrender.com
   ▼
Render Static Site   프론트
   │ https://stroop-api.onrender.com/api
   ▼
Render Web Service   Spring Boot · Docker · 싱가포르
   │ MySQL 프로토콜 + TLS
   ▼
TiDB Cloud Serverless   랭킹 기록 저장 · 싱가포르
```

개발용 `dev` 프로필은 메모리 H2 DB 를 써서 MySQL 설치 없이 바로 서버를 띄울 수 있게 했다.

## 배운 점

- 프론트와 서버가 같은 규칙(닉네임 정규식, 순위 기준)을 각자 구현하면 반드시 어긋난다. 규칙을 문서로 먼저 확정하고 양쪽이 같은 값을 쓰게 했다.
- 6명이 열흘 안에 충돌 없이 작업하려면, 브랜치 규칙보다 **폴더 소유권**이 더 효과가 컸다.
