import { describe, expect, it } from 'vitest';
import { mediaFromURL, planPaste, type MediaBlot } from './media-url.js';

describe('mediaFromURL', () => {
	it.each([
		['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'yt'],
		['https://youtu.be/dQw4w9WgXcQ', 'yt'],
		['https://vimeo.com/76979871', 'vm'],
		['https://www.tiktok.com/@someone/video/7106594312292453675', 'tt'],
		['https://www.facebook.com/watch/?v=10153231379946729', 'fb'],
		['https://www.instagram.com/reel/C1a2B3c4D5e/', 'ig']
	])('makes a video link a video: %s', (link, provider) => {
		expect(mediaFromURL(link)).toEqual({
			blot: 'video',
			media: { url: link, type: 'url', kind: 'video', fileType: provider }
		});
	});

	it.each([
		['https://example.com/cat.jpg', 'jpg'],
		['https://example.com/a/b/Cat.JPEG?w=600#top', 'jpeg'],
		['http://cdn.example.com/logo.svg', 'svg'],
		['https://example.com/photo.webp', 'webp'],
		['https://example.com/anim.gif', 'gif']
	])('makes an image link an image: %s', (link, ext) => {
		expect(mediaFromURL(link)).toMatchObject({
			blot: 'image',
			media: { type: 'url', kind: 'image', fileType: ext }
		});
	});

	it.each([
		['https://example.com/files/report.pdf', 'pdf', 'report.pdf'],
		['https://example.com/Q3%20plan.docx?download=1', 'docx', 'Q3 plan.docx'],
		['https://example.com/old.doc', 'doc', 'old.doc'],
		['https://example.com/data/export.csv', 'csv', 'export.csv'],
		['https://example.com/notes.txt', 'txt', 'notes.txt'],
		['https://example.com/budget.xlsx', 'xlsx', 'budget.xlsx']
	])('makes a document link a document: %s', (link, ext, fileName) => {
		expect(mediaFromURL(link)).toMatchObject({
			blot: 'document',
			media: { type: 'url', kind: 'doc', fileType: ext, fileName }
		});
	});

	it('keeps the link as given, after trimming', () => {
		expect(mediaFromURL('  https://example.com/cat.png\n')?.media.url).toBe(
			'https://example.com/cat.png'
		);
	});

	it.each([
		'',
		'https://example.com',
		'https://example.com/page',
		'https://example.com/page.html',
		'https://example.com/archive.zip',
		'https://www.facebook.com/someone',
		'notes.txt',
		'example.com/cat.jpg',
		'ftp://example.com/report.pdf',
		'javascript:alert(1)//x.png',
		'see https://example.com/cat.jpg',
		'https://example.com/cat.jpg https://example.com/dog.jpg'
	])('leaves anything else as text: %s', (text) => {
		expect(mediaFromURL(text)).toBeUndefined();
	});
});

describe('planPaste', () => {
	const yt = 'https://youtu.be/jNQXAC9IVRw';
	const vm = 'https://vimeo.com/76979871';
	const cat = 'https://example.com/cat.jpg';
	const dog = 'https://example.com/dog.png';
	const pdf = 'https://example.com/report.pdf';
	const csv = 'https://example.com/data.csv';
	const page = 'https://example.com/page';

	const options = (multiple: MediaBlot[] = [], enabled?: MediaBlot[]) => ({
		enabled: (blot: MediaBlot) => !enabled || enabled.includes(blot),
		multiple: (blot: MediaBlot) => multiple.includes(blot)
	});
	/** The plan as short labels: "image:2" is an image embed of two items, a link stays itself. */
	const shape = (text: string, opts = options()) =>
		planPaste(text, opts)?.map((part) =>
			'link' in part ? part.link : `${part.blot}:${part.media.length}`
		);

	it('embeds a single link', () => {
		expect(shape(cat)).toEqual(['image:1']);
	});

	it('takes links split by spaces, tabs and line breaks, in order', () => {
		expect(shape(`${cat}\n${yt}\r\n${pdf}\t `)).toEqual(['image:1', 'video:1', 'document:1']);
	});

	it('takes links listed with commas or semicolons, keeping commas inside a link', () => {
		expect(shape(`${cat}, ${dog};\n${pdf},`)).toEqual(['image:1', 'image:1', 'document:1']);
		expect(planPaste('https://example.com/w_100,h_100/cat.jpg', options())?.[0]).toMatchObject({
			media: [{ url: 'https://example.com/w_100,h_100/cat.jpg' }]
		});
	});

	it('gives each image its own embed when the tool takes one item', () => {
		expect(shape(`${cat} ${dog}`)).toEqual(['image:1', 'image:1']);
	});

	it('always puts documents in a row in one embed, even when the tool takes one item', () => {
		expect(shape(`${pdf} ${csv} ${cat} ${pdf}`)).toEqual(['document:2', 'image:1', 'document:1']);
	});

	it('shares one embed among images or documents in a row when the tool takes several', () => {
		expect(shape(`${cat} ${dog} ${pdf} ${csv} ${cat}`, options(['image', 'document']))).toEqual([
			'image:2',
			'document:2',
			'image:1'
		]);
	});

	it('keeps media in the order pasted inside a shared embed', () => {
		const [part] = planPaste(`${dog} ${cat}`, options(['image']))!;
		expect('media' in part && part.media.map((m) => m.url)).toEqual([dog, cat]);
	});

	it('drops a repeated link from a shared embed', () => {
		expect(shape(`${cat} ${cat} ${dog}`, options(['image']))).toEqual(['image:2']);
	});

	it('always gives each video its own embed', () => {
		expect(shape(`${yt} ${vm}`, options(['video']))).toEqual(['video:1', 'video:1']);
	});

	it('keeps links that are not media as text, in place', () => {
		expect(shape(`${cat} ${page} ${dog}`, options(['image']))).toEqual([
			'image:1',
			page,
			'image:1'
		]);
	});

	it('keeps links for a tool the editor lacks as text', () => {
		expect(shape(`${cat} ${yt}`, options([], ['image']))).toEqual(['image:1', yt]);
	});

	it('plans links alone, with nothing to embed, as links', () => {
		expect(shape(`${page} ${yt}`, options([], ['image']))).toEqual([page, yt]);
	});

	it('puts several links that stay text each on a line of their own', () => {
		expect(planPaste(`  ${page}, ${yt};\r\n${vm} ${cat} ${page}`, options([], ['image']))).toEqual([
			{ link: page, ownLine: true },
			{ link: yt, ownLine: true },
			{ link: vm, ownLine: true },
			expect.objectContaining({ blot: 'image' }),
			{ link: page, ownLine: true }
		]);
	});

	it('keeps a lone link that stays text in the line, embeds or not', () => {
		expect(planPaste(page, options())).toEqual([{ link: page, ownLine: false }]);
		expect(planPaste(`${cat} ${page}`, options())).toEqual([
			expect.objectContaining({ blot: 'image' }),
			{ link: page, ownLine: false }
		]);
	});

	it('leaves an empty paste to the editor', () => {
		expect(planPaste(' \n ', options())).toBeUndefined();
	});

	it.each([`see ${cat}`, `${cat} and ${dog}`, `notes.txt ${cat}`])(
		'leaves anything with words besides links to the editor: %s',
		(text) => {
			expect(planPaste(text, options())).toBeUndefined();
		}
	);
});
