import { getCollection } from 'astro:content';

/** 배포 빌드에서는 draft 를 빼고, order → 이름 순으로 정렬한 프로젝트 목록 */
export async function getProjects() {
	const all = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
	return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}
