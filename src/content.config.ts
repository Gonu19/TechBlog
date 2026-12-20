import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// 글의 큰 분류 하나 (예: CS). 새 이름을 적으면 메뉴에 자동으로 생긴다.
			// URL 에 쓰이므로 / ? # % 는 쓸 수 없다.
			category: z
				.string()
				.trim()
				.regex(/^[^/?#%]+$/, '카테고리에 / ? # % 는 쓸 수 없고, 비워 둘 수 없다')
				.optional(),
			// 소문자·하이픈 권장 (예: [astro, web-performance]). URL 에 그대로 쓰인다.
			tags: z.array(z.string()).default([]),
			// true 면 배포 사이트에서는 숨기고 개발 서버에서만 보인다
			draft: z.boolean().default(false),
		}),
});

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			// 한 줄 요약: 목록과 홈 카드에 나온다
			summary: z.string(),
			// 예: '2026.03 – 2026.06'
			period: z.string(),
			// 예: '개인 프로젝트', '팀 프로젝트 (4명) · 프론트엔드 담당'
			role: z.string().optional(),
			stack: z.array(z.string()).default([]),
			github: z.url().optional(),
			demo: z.url().optional(),
			cover: z.optional(image()),
			// 홈의 '대표 프로젝트'에 올릴지
			featured: z.boolean().default(false),
			// 작을수록 앞에 나온다
			order: z.number().default(100),
			// true 면 배포 사이트에서는 숨기고 개발 서버에서만 보인다
			draft: z.boolean().default(false),
			// 이 프로젝트에 관한 블로그 글 id (src/content/blog 의 파일 이름)
			relatedPosts: z.array(z.string()).default([]),
		}),
});

export const collections = { blog, projects };
