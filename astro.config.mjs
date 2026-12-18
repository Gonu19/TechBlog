// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://tech-blog-gonu.vercel.app',
	integrations: [mdx(), sitemap()],
	markdown: {
		shikiConfig: {
			// 코드 블록도 사이트 테마(라이트/다크)를 따라간다
			themes: { light: 'github-light', dark: 'github-dark' },
			defaultColor: false,
		},
	},
});
