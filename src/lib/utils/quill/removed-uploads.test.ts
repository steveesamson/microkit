import { describe, expect, it, vi } from 'vitest';
import type { PreviewableMedia } from '$lib/types.js';
import { syncRemovedUploads } from './removed-uploads.js';

const embedded = (url: string): PreviewableMedia => ({
	url,
	type: 'file',
	kind: 'image',
	fileType: 'png'
});
const a = embedded('https://cdn.test/a.png');
const b = embedded('https://cdn.test/b.png');

/** A stand-in for microform's files: add puts the item back in the list, like microform's restore. */
const setup = (list: PreviewableMedia[] = []) => {
	const removedItems: PreviewableMedia[] = [];
	const files = {
		remove: vi.fn((m: PreviewableMedia) => {
			removedItems.push(m);
			const at = list.findIndex((x) => x.url === m.url);
			if (at !== -1) list.splice(at, 1);
		}),
		add: vi.fn((url: string) => {
			const item = removedItems.find((m) => m.url === url)!;
			list.push(item);
			return item;
		})
	};
	const sync = syncRemovedUploads(
		() => files as never,
		() => list
	);
	return { files, sync, list };
};

describe('syncRemovedUploads', () => {
	it('does nothing without files', () => {
		const list = [a];
		syncRemovedUploads(
			() => undefined,
			() => list
		)([a]);
		expect(list).toEqual([a]);
	});

	it('removes a file newly out of the editor, marked as an uploaded one of ours', () => {
		const { files, sync } = setup();
		sync([a]);
		expect(files.remove).toHaveBeenCalledExactlyOnceWith({ ...a, type: 'url', uploaded: true });
	});

	it('tells microform only what changed, as the list grows', () => {
		const { files, sync } = setup();
		sync([a]);
		sync([a]);
		sync([a, b]);
		expect(files.remove.mock.calls.map(([m]) => m.url)).toEqual([a.url, b.url]);
		expect(files.add).not.toHaveBeenCalled();
	});

	it('adds back a file that returns, as on undo', () => {
		const { files, sync } = setup();
		sync([a, b]);
		sync([b]);
		expect(files.add).toHaveBeenCalledExactlyOnceWith(a.url, 'image');
		sync([a, b]);
		expect(files.remove).toHaveBeenCalledTimes(3);
	});

	it("removes the form's own media item for the file, keeping its fields", () => {
		const saved: PreviewableMedia = { ...a, fileName: 'a.png' };
		const { files, sync, list } = setup([saved]);
		sync([a]);
		expect(files.remove).toHaveBeenCalledExactlyOnceWith({
			...saved,
			type: 'url',
			uploaded: true
		});
		expect(list).toEqual([]);
	});

	it('puts a returning file back in the media list only if it was there', () => {
		const inList = setup([a]);
		inList.sync([a]);
		inList.sync([]);
		expect(inList.list.map((m) => m.url)).toEqual([a.url]);

		const notInList = setup();
		notInList.sync([b]);
		notInList.sync([]);
		expect(notInList.files.add).toHaveBeenCalledOnce();
		expect(notInList.list).toEqual([]);
	});
});
