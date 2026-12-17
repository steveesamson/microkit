import { describe, expect, it } from 'vitest';
import type { PreviewableMedia } from '$lib/types.js';
import { embeddedFileUrls, trackRemovedUploads } from './embed-data.js';

const file = (url: string, kind: PreviewableMedia['kind'] = 'image'): PreviewableMedia => ({
	url,
	type: 'file',
	kind,
	fileType: 'png'
});
const link = (url: string): PreviewableMedia => ({
	url,
	type: 'url',
	kind: 'doc',
	fileType: 'pdf'
});
const embed = (blot: string, ...media: PreviewableMedia[]) => ({
	insert: { [blot]: { id: blot, media } }
});

const local = file('blob:http://localhost/1');
const uploadedA = file('https://cdn.test/a.png');
const uploadedB = file('https://cdn.test/b.pdf', 'doc');

describe('trackRemovedUploads', () => {
	it('lists nothing while every uploaded file is still there, and ignores links and text', () => {
		const track = trackRemovedUploads();
		expect(
			track([
				{ insert: 'Hello\n' },
				embed('image', local, uploadedA),
				embed('document', link('https://x.test/c.pdf')),
				{ insert: { 'code-block': { id: 'c', language: 'js', body: '' } } }
			])
		).toEqual([]);
	});

	it('reports an uploaded file once it leaves the editor', () => {
		const track = trackRemovedUploads();
		track([embed('image', uploadedA), embed('document', uploadedB)]);
		expect(track([embed('image', uploadedA)])).toEqual([uploadedB.url]);
		expect(track([])).toEqual([uploadedA.url, uploadedB.url]);
	});

	it('stops reporting a file that comes back, as on undo', () => {
		const track = trackRemovedUploads();
		track([embed('image', uploadedA)]);
		expect(track([])).toEqual([uploadedA.url]);
		expect(track([embed('image', uploadedA)])).toEqual([]);
	});

	it('never reports device files: they were never uploaded', () => {
		const track = trackRemovedUploads();
		track([embed('image', local)]);
		expect(track([])).toEqual([]);
	});

	it('copes with embeds that carry no media list', () => {
		const track = trackRemovedUploads();
		expect(track([{ insert: { image: { id: 'x' } } }, { insert: { video: null } }])).toEqual([]);
	});
});

describe('embeddedFileUrls', () => {
	it('lists the files in every media embed, device and uploaded, but not links', () => {
		expect(
			embeddedFileUrls([
				{ insert: 'Hi\n' },
				embed('image', local, uploadedA),
				embed('document', uploadedB, link('https://x.test/c.pdf')),
				{ insert: { image: { id: 'x' } } }
			])
		).toEqual(new Set([local.url, uploadedA.url, uploadedB.url]));
	});
});
