import { getCollection } from 'astro:content';

/**
 * 블로그 글 목록. 배포 빌드에서는 draft 를 빼고, 최신 글이 앞에 오게 정렬한다.
 * 글을 가져오는 곳은 모두 이 함수를 써야 draft 가 새어 나가지 않는다.
 */
export async function getPosts() {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
