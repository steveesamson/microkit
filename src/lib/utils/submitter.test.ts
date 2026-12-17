import { describe, expect, it, vi } from 'vitest';
import { submitter } from './submitter.js';

describe('submitter', () => {
	const submitted = { data: { article: '<img src="blob:http://localhost/a">' } };
	const uploaded = { article: '<img src="https://cdn.test/a.png">' };

	it('runs upload, then save and remove with the values upload resolved with', async () => {
		const calls: string[] = [];
		const upload = vi.fn(async () => (calls.push('upload'), uploaded));
		const save = vi.fn(async () => void calls.push('save'));
		const remove = vi.fn(async () => void calls.push('remove'));

		const running = submitter(submitted).upload(upload).save(save).remove(remove);
		expect(running).toBeInstanceOf(Promise);
		await running;

		expect(calls).toEqual(['upload', 'save', 'remove']);
		expect(upload).toHaveBeenCalledWith(submitted);
		expect(save).toHaveBeenCalledWith(uploaded);
		expect(remove).toHaveBeenCalledWith(uploaded);
	});

	it('runs without being awaited, and settles once save is done when there is no remove', async () => {
		const save = vi.fn();
		const running = submitter(submitted)
			.upload(() => uploaded)
			.save(save);
		expect(running).toBeInstanceOf(Promise);
		await new Promise((r) => setTimeout(r, 0));
		expect(save).toHaveBeenCalledWith(uploaded);
		await expect(running).resolves.toBeUndefined();
	});

	it('stops at a stage that throws, and rejects with its error', async () => {
		const save = vi.fn();
		const remove = vi.fn();
		await expect(
			submitter(submitted)
				.upload(() => Promise.reject(new Error('403')))
				.save(save)
				.remove(remove)
		).rejects.toThrow('403');
		expect(save).not.toHaveBeenCalled();

		await expect(
			submitter(submitted)
				.upload(async () => uploaded)
				.save(() => Promise.reject(new Error('db down')))
				.remove(remove)
		).rejects.toThrow('db down');
		expect(remove).not.toHaveBeenCalled();
	});

	it('refuses a remove stage added once the submit has started', async () => {
		const running = submitter(submitted)
			.upload(async () => uploaded)
			.save(() => {});
		await running;
		expect(() => running.remove(() => {})).toThrow(/straight onto \.save/);
	});
});
