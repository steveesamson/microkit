// Fails the package build if dist/ still imports through an alias such as $lib. svelte-package
// rewrites aliases to relative paths, but its matcher skips some import forms (a default import
// whose name starts with "_" or "$", for one), and apps that install the package can't resolve them.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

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
