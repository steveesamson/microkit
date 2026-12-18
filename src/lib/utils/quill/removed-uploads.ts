import type { MediaKind, PendingUploads, PreviewableMedia } from '$lib/types.js';

/**
 * Tells microform's `files` (read through `getFiles`, as the prop may change) about the uploaded files a RichEditor took out, and put back: give the
 * returned function every uploaded file out of the editor so far, each time that list changes (the
 * editor's `onremoved`). A file newly out is removed through `files`, marked `uploaded`, so the
 * submit lists it in `files.removed`; a file back (say, by undo) is added back, which takes it out
 * of that list. `mediaList` is the form's media list, which keeps its items only if they were there.
 */
export const syncRemovedUploads = (
	getFiles: () => Pick<PendingUploads, 'add' | 'remove'> | undefined,
	mediaList: () => PreviewableMedia[] | undefined
) => {
	// The files taken off the form, by URL, and whether the form's media list held them.
	const takenOff = new Map<string, { kind: MediaKind; listed: boolean }>();

	return (removed: readonly PreviewableMedia[]) => {
		const files = getFiles();
		if (!files) return;
		const now = new Map(removed.map((m) => [m.url, m]));
		for (const [url, { kind, listed }] of takenOff) {
			if (now.has(url)) continue;
			takenOff.delete(url);
			// Restores the item microform kept, which takes it out of files.removed again.
			files.add(url, kind);
			// It goes back where it was: not into the media list if it never was in it.
			if (!listed) {
				const list = mediaList();
				const at = list?.findIndex((m) => m.url === url) ?? -1;
				if (at !== -1) list?.splice(at, 1);
			}
		}
		for (const [url, media] of now) {
			if (takenOff.has(url)) continue;
			const listed = mediaList()?.find((m) => m.url === url);
			takenOff.set(url, { kind: media.kind, listed: !!listed });
			// Marked as one of ours, so microform lists it in files.removed.
			files.remove({ ...(listed ?? media), type: 'url', uploaded: true });
		}
	};
};
