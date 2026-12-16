import { describe, expect, it } from 'vitest';
import { getVideoId, getVideoURL, videoIsSupported } from './media.svelte.js';

describe('getVideoId', () => {
	it.each([
		['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
		['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s', 'dQw4w9WgXcQ'],
		['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
		['https://youtu.be/dQw4w9WgXcQ?si=abc', 'dQw4w9WgXcQ'],
		['https://www.youtube.com/shorts/aBcD1234', 'aBcD1234']
	])('reads the YouTube id from %s', (link, vid) => {
		expect(getVideoId(link)).toMatchObject({ type: 'yt', vid });
	});

	it('reads a Vimeo id', () => {
		expect(getVideoId('https://vimeo.com/76979871')).toMatchObject({ type: 'vm', vid: '76979871' });
		expect(getVideoId('https://www.vimeo.com/76979871')).toMatchObject({ type: 'vm' });
	});

	it('reads a TikTok id', () => {
		expect(getVideoId('https://www.tiktok.com/@someone/video/7106594312292453675')).toMatchObject({
			type: 'tt',
			vid: '7106594312292453675'
		});
	});

	it('finds nothing for another site', () => {
		expect(getVideoId('https://example.com/video/1')).toMatchObject({
			type: undefined,
			vid: undefined
		});
	});
});

describe('getVideoURL', () => {
	it('builds each provider’s embed URL', () => {
		expect(getVideoURL({ type: 'yt', vid: 'abc' })).toMatch(
			/^https:\/\/www\.youtube\.com\/embed\/abc\?/
		);
		expect(getVideoURL({ type: 'vm', vid: '123' })).toMatch(
			/^https:\/\/player\.vimeo\.com\/video\/123\?/
		);
		expect(getVideoURL({ type: 'tt', vid: '9' })).toMatch(
			/^https:\/\/www\.tiktok\.com\/embed\/v2\/9\?/
		);
	});

	it('has none for an unknown provider', () => {
		expect(getVideoURL({ type: undefined, vid: 'x' })).toBeUndefined();
	});
});

describe('videoIsSupported', () => {
	it.each([
		'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
		'https://youtu.be/dQw4w9WgXcQ',
		'https://m.youtube.com/watch?v=x',
		'https://vimeo.com/76979871',
		'https://www.tiktok.com/@someone/video/1',
		'https://tiktok.com/@a/video/1'
	])('takes %s', (link) => {
		expect(videoIsSupported(link)).toBe(true);
	});

	it.each([
		'https://example.com/watch?v=1',
		'https://youtube.com.evil.test/watch?v=1',
		'',
		'not a url'
	])('rejects %s', (link) => {
		expect(videoIsSupported(link)).toBe(false);
	});
});
