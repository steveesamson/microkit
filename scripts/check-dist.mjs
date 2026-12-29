// Fails the package build if dist/ still imports through an alias such as $lib. svelte-package
// rewrites aliases to relative paths, but its matcher skips some import forms (a default import
// whose name starts with "_" or "$", for one), and apps that install the package can't resolve them.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'vite';

const ALIAS_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])\$lib[/'"]/;

const files = await readdir('dist', { recursive: true });
const bad = [];
for (const file of files) {
	if (!/\.(js|ts|svelte)$/.test(file)) continue;
	const lines = (await readFile(path.join('dist', file), 'utf8')).split('\n');
	lines.forEach((line, i) => {
		if (ALIAS_IMPORT.test(line) && !line.trim().startsWith('//')) {
			bad.push(`dist/${file}:${i + 1}: ${line.trim()}`);
		}
	});
}
if (bad.length) {
	console.error(`$lib imports left in dist/ (apps can't resolve them):\n${bad.join('\n')}`);
	process.exit(1);
}

// Fails it too if an app's bundler would drop a file that registers something with Quill. Such a
// file is imported only for that, so it must match `sideEffects` in package.json. Without a match
// the bundler leaves it out, with no error, and the editor cannot insert what it registers.
const registers = [];
for (const file of files) {
	if (!file.endsWith('.js') || /\.(test|spec)\./.test(file)) continue;
	if (/^Quill\.register\(/m.test(await readFile(path.join('dist', file), 'utf8'))) {
		registers.push(file);
	}
}
const ENTRY = 'virtual:entry';
const dropped = [];
for (const file of registers) {
	const { output } = await build({
		configFile: false,
		logLevel: 'error',
		plugins: [
			{
				name: 'entry',
				resolveId: (id) => (id === ENTRY ? id : undefined),
				load: (id) =>
					id === ENTRY ? `await import(${JSON.stringify(path.resolve('dist', file))});` : undefined
			}
		],
		build: {
			write: false,
			minify: false,
			target: 'esnext',
			rollupOptions: { input: ENTRY, external: ['quill', /^highlight\.js/] }
		}
	});
	const code = output.map((chunk) => ('code' in chunk ? chunk.code : '')).join('\n');
	if (!/\.register\(/.test(code)) dropped.push(`dist/${file}`);
}
if (!registers.length || dropped.length) {
	console.error(
		registers.length
			? `Bundlers drop these, so add them to sideEffects in package.json:\n${dropped.join('\n')}`
			: 'No file in dist/ registers anything with Quill. Has the check gone out of date?'
	);
	process.exit(1);
}
