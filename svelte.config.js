import { mdsvex, escapeSvelte } from 'mdsvex';
import adapter from '@sveltejs/adapter-static';
import shiki from 'shiki';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// One highlighter for the whole process. Creating one per code block starts a new oniguruma
// (WebAssembly) instance each time; a long-running dev server re-renders the docs page until
// oniguruma runs out of memory and every page fails with a 500.
let highlighterPromise;
const getHighlighter = () => (highlighterPromise ??= shiki.getHighlighter({ theme: 'poimandres' }));

/** @type {import('mdsvex').MdsvexOptions} */
const mdsvexOptions = {
	extensions: ['.md'],
	highlight: {
		highlighter: async (code, lang = 'text') => {
			const highlighter = await getHighlighter();
			const html = escapeSvelte(highlighter.codeToHtml(code, { lang }));
			return `{@html \`${html}\` }`;
		}
	}
};
/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://svelte.dev/docs/kit/integrations
	// for more information about preprocessors
	preprocess: [vitePreprocess(), mdsvex(mdsvexOptions)],

	kit: {
		adapter: adapter({
			// default options are shown
			outDir: 'docs',
			pages: 'docs',
			assets: 'docs',
			fallback: null,
			precompress: false
		}),
		paths: {
			// change below to your repo name
			base: process.argv.includes('dev') ? '' : process.env.BASE_PATH
		},
		// SvelteKit stamps each build with the time by default, which renames the docs' entry
		// files on every build. The package version keeps docs/ unchanged until the site changes.
		version: { name: pkg.version }
	},

	extensions: ['.svelte', '.md']
};

export default config;
