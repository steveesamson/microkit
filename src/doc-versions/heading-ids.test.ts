import { describe, expect, it } from 'vitest';
import { compile } from 'mdsvex';
import { headingIds } from './heading-ids.js';

const idsOf = async (markdown: string) => {
	const result = await compile(markdown, { rehypePlugins: [headingIds] });
	return [...result!.code.matchAll(/<h\d(?: id="([^"]*)")?>/g)].map((match) => match[1]);
};

describe('headingIds', () => {
	it('makes ids from the text of headings, except the title', async () => {
		expect(await idsOf('# microkit\n\n## Media forms\n\n### `ImageForm`\n\n# More')).toEqual([
			undefined,
			'media-forms',
			'imageform',
			'more'
		]);
	});

	it('numbers repeated headings', async () => {
		expect(await idsOf('# Kit\n\n## Use\n\n## Use\n\n## Introduction')).toEqual([
			undefined,
			'use',
			'use-2',
			'introduction-2'
		]);
	});
});
