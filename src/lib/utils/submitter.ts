/**
 * Saving a form whose RichEditors (or file fields) hold device files, as three stages run in
 * order: upload, save, remove. submitter only runs them; what each does is the app's (or an
 * uploader library's).
 */
import type { FormSubmitData, FormValues } from '$lib/types.js';

/**
 * Uploads the form's device files (`files.pendings`) and resolves with the form's values, the
 * uploaded URLs in place of the `blob:` previews.
 */
export type SubmitUpload = (submitted: FormSubmitData) => FormValues | Promise<FormValues>;
/** Saves the values `upload` resolved with. */
export type SubmitSave = (data: FormValues) => unknown;
/** Runs once `save` went through, with the same values: e.g. deletes the files in `files.removed`. */
export type SubmitRemove = (data: FormValues) => unknown;

/** A submit, waiting for its upload stage. */
export type Submitting = {
	upload: (upload: SubmitUpload) => Uploading;
};
/** An upload stage, waiting for its save stage. */
export type Uploading = {
	/** Runs `upload`, then `save` with the values it resolved with. */
	save: (save: SubmitSave) => Saving;
};
/** The running submit: settles once its stages have run. */
export type Saving = Promise<void> & {
	/**
	 * Adds `remove`, run once `save` went through. Chain it straight onto `.save(…)`: the stages
	 * start once the chain is built, and adding it after that throws.
	 */
	remove: (remove: SubmitRemove) => Promise<void>;
};

/**
 * Runs a submit through three stages in order: `upload`, then `save` with the values it resolved
 * with, then `remove` with the same values. The chain is a promise that settles once they have
 * run; a stage that throws stops the ones after it, and the promise rejects with its error.
 *
 * ```ts
 * const onsubmit = (submitted: FormSubmitData) =>
 * 	submitter(submitted).upload(uploadFiles).save(saveArticle).remove(deleteRemoved);
 * ```
 */
export const submitter = (submitted: FormSubmitData): Submitting => ({
	upload: (upload) => ({
		save: (save) => {
			let remove: SubmitRemove | undefined;
			let started = false;
			// Starts a microtask later, so `.remove(…)` chained in the same expression is in time.
			const running = Promise.resolve().then(async () => {
				started = true;
				const data = await upload(submitted);
				await save(data);
				await remove?.(data);
			});
			return Object.assign(running, {
				remove: (stage: SubmitRemove) => {
					if (started) throw new Error('submitter: chain .remove(…) straight onto .save(…)');
					remove = stage;
					return running;
				}
			});
		}
	})
});
