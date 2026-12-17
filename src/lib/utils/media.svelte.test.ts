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

	it.each([
		['https://www.youtube.com/embed/aBcD1234', 'aBcD1234'],
		['https://www.youtube.com/live/aBcD1234?feature=share', 'aBcD1234'],
		['www.youtube.com/watch?v=aBcD1234', 'aBcD1234']
	])('reads more YouTube forms: %s', (link, vid) => {
		expect(getVideoId(link)).toMatchObject({ type: 'yt', vid });
	});

	it('reads Vimeo ids behind a channel and from the player', () => {
		expect(getVideoId('https://vimeo.com/channels/staffpicks/76979871')).toMatchObject({
			type: 'vm',
			vid: '76979871'
		});
		expect(getVideoId('https://player.vimeo.com/video/76979871')).toMatchObject({
			type: 'vm',
			vid: '76979871'
		});
	});

	it.each([
		'https://www.facebook.com/watch/?v=10153231379946729',
		'https://www.facebook.com/facebook/videos/10153231379946729/',
		'https://m.facebook.com/reel/1234567890',
		'https://www.facebook.com/share/v/AbCdEf123/',
		'https://fb.watch/abcDEF123/'
	])('takes the whole Facebook video link as its id: %s', (link) => {
		const { type, vid } = getVideoId(link);
		expect(type).toBe('fb');
		expect(vid).toMatch(/^https:\/\/(www\.|m\.)?(facebook\.com|fb\.watch)\//);
	});

	it('drops the fragment from a Facebook link', () => {
		expect(getVideoId('https://www.facebook.com/watch/?v=1#comments').vid).toBe(
			'https://www.facebook.com/watch/?v=1'
		);
	});

	it.each([
		['https://www.instagram.com/p/C1a2B3c4D5e/', 'C1a2B3c4D5e'],
		['https://www.instagram.com/reel/C1a2B3c4D5e/?igsh=xyz', 'C1a2B3c4D5e'],
		['https://instagram.com/reels/C1a2B3c4D5e', 'C1a2B3c4D5e'],
		['https://www.instagram.com/tv/C1a2B3c4D5e', 'C1a2B3c4D5e'],
		['https://www.instagram.com/someone/p/C1a2B3c4D5e/', 'C1a2B3c4D5e']
	])('reads the Instagram code from %s', (link, vid) => {
		expect(getVideoId(link)).toMatchObject({ type: 'ig', vid });
	});

	it.each([
		'https://www.facebook.com/someone',
		'https://www.facebook.com/someone/photos/1',
		'https://www.instagram.com/someone/',
		'https://www.youtube.com/@someone',
		'https://www.tiktok.com/@someone'
	])('finds no video in a profile or photo link: %s', (link) => {
		expect(getVideoId(link)).toMatchObject({ type: undefined, vid: undefined });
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

	it('builds the Facebook and Instagram embed URLs', () => {
		expect(getVideoURL({ type: 'fb', vid: 'https://www.facebook.com/watch/?v=1' })).toBe(
			'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fwatch%2F%3Fv%3D1&show_text=false'
		);
		expect(getVideoURL({ type: 'ig', vid: 'C1a2B3c4D5e' })).toBe(
			'https://www.instagram.com/p/C1a2B3c4D5e/embed/'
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
		'https://tiktok.com/@a/video/1',
		'https://www.facebook.com/watch/?v=1',
		'https://fb.watch/abc/',
		'https://www.instagram.com/reel/C1a2B3c4D5e/'
	])('takes %s', (link) => {
		expect(videoIsSupported(link)).toBe(true);
	});

	it.each([
		'https://example.com/watch?v=1',
		'https://youtube.com.evil.test/watch?v=1',
		'https://www.youtube.com/watch',
		'https://facebook.com.evil.test/watch/?v=1',
		'',
		'not a url'
	])('rejects %s', (link) => {
		expect(videoIsSupported(link)).toBe(false);
	});
});
