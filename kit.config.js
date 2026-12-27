/// <reference types="node" />
import { mdsvex, escapeSvelte } from 'mdsvex';
import adapter from '@sveltejs/adapter-static';
import shiki from 'shiki';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { readFileSync } from 'node:fs';
import { headingIds } from './src/doc-versions/heading-ids.js';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// One highlighter for the whole process. Creating one per code block starts a new oniguruma
// (WebAssembly) instance each time; a long-running dev server re-renders the docs page until
// oniguruma runs out of memory and every page fails with a 500.
let highlighterPromise;
const getHighlighter = () => (highlighterPromise ??= shiki.getHighlighter({ theme: 'poimandres' }));

/** @type {import('mdsvex').MdsvexOptions} */
const mdsvexOptions = {
	extensions: ['.md'],
	rehypePlugins: [headingIds],
	highlight: {
		highlighter: async (code, lang = 'text') => {
			const highlighter = await getHighlighter();
			const html = escapeSvelte(highlighter.codeToHtml(code, { lang }));
			return `{@html \`${html}\` }`;
		}
	}
};
/**
 * SvelteKit and Svelte options for the docs site, passed to sveltekit() in vite.config.ts.
 * SvelteKit 3 no longer reads svelte.config.js; ESLint imports this file to parse .svelte files.
 * @type {import('@sveltejs/kit/vite').Config}
 */
const config = {
	preprocess: [vitePreprocess(), mdsvex(mdsvexOptions)],
	extensions: ['.svelte', '.md'],

	// The docs site: a static build into docs/, which GitHub Pages serves from main.
	adapter: adapter({
		pages: 'docs',
		assets: 'docs',
		precompress: false
	}),
	paths: {
		// The release workflow builds with BASE_PATH=/microkit for GitHub Pages.
		base: /** @type {'' | `/${string}`} */ (
			process.argv.includes('dev') ? '' : (process.env.BASE_PATH ?? '')
		)
	},
	// SvelteKit stamps each build with the time by default, which renames the docs' entry
	// files on every build. The package version keeps docs/ unchanged until the site changes.
	version: { name: pkg.version },
	// SvelteKit 3 dropped the built-in $lib; the alias keeps it. svelte-package turns it into
	// relative paths in dist/. (alias is deprecated, so svelte-kit sync warns about it.)
	alias: {
		$lib: 'src/lib'
	}
};

export default config;
