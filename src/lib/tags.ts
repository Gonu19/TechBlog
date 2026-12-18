import { getCollection } from 'astro:content';

/** 모든 글의 태그를 글 수가 많은 순(같으면 이름 순)으로 모은다 */
export async function getTagCounts() {
	const counts = new Map<string, number>();
	for (const post of await getCollection('blog')) {
		for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}/`;
