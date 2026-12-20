import { getPosts } from './posts';

/**
 * 글에 적힌 카테고리를 글 수가 많은 순(같으면 이름 순)으로 모은다.
 * 따로 정해 둔 목록은 없다. 글에 새 카테고리를 적으면 메뉴와 목록 페이지가 생긴다.
 */
export async function getCategoryCounts() {
	const counts = new Map<string, number>();
	for (const { data } of await getPosts()) {
		if (data.category) counts.set(data.category, (counts.get(data.category) ?? 0) + 1);
	}
	return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const categoryHref = (category: string) => `/categories/${encodeURIComponent(category)}/`;
