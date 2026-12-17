import { describe, expect, it } from 'vitest';
import { replaceBlobUrls } from './media.js';

describe('replaceBlobUrls', () => {
	const a = 'blob:http://localhost/1111';
	const b = 'blob:http://localhost/2222';
	const uploaded = new Map([
		[a, 'https://cdn.test/a.png'],
		[b, 'https://cdn.test/b.pdf']
	]);

	it('swaps every blob: URL in an editor HTML, each time it appears', () => {
		const html = `<figure data-media="[{&quot;url&quot;:&quot;${a}&quot;}]"><img src="${a}"></figure><a href="${b}">b</a>`;
		expect(replaceBlobUrls(html, uploaded)).toBe(
			'<figure data-media="[{&quot;url&quot;:&quot;https://cdn.test/a.png&quot;}]"><img src="https://cdn.test/a.png"></figure><a href="https://cdn.test/b.pdf">b</a>'
		);
	});

	it('swaps them in a delta stored as JSON, which still parses', () => {
		const json = JSON.stringify({ ops: [{ insert: { image: { id: 'x', media: [{ url: a }] } } }] });
		expect(JSON.parse(replaceBlobUrls(json, uploaded))).toEqual({
			ops: [{ insert: { image: { id: 'x', media: [{ url: 'https://cdn.test/a.png' }] } } }]
		});
	});

	it('leaves other URLs, and blob: URLs it was not given, alone', () => {
		const text = `https://example.com ${'blob:http://localhost/9999'}`;
		expect(replaceBlobUrls(text, uploaded)).toBe(text);
	});
});
