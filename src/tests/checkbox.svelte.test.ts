import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import type { Params } from '@steveesamson/microform';
import type { ChoiceItem, Microkit } from '$lib/index.js';
import KitCheckbox from './kit-checkbox.svelte';

/** microform validates asynchronously: give it a moment after each change. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

// Each of these is inside another one's text: 1 and -1 in -14, and 4 in 14.
const DAYS = ['-14', '-1', '1', '4', '14'].map((value) => ({ value, label: `Day ${value}` }));

const setup = async (
	days: string,
	{ items = DAYS, value }: { items?: ChoiceItem[]; value?: string | string[] } = {}
) => {
	const onsubmit = vi.fn();
	let kit!: Microkit<Params>;
	render(KitCheckbox, { data: { days }, value, items, onsubmit, onready: (k) => (kit = k) });
	await settle();
	const boxes = () => screen.getAllByRole('checkbox') as HTMLInputElement[];
	const click = async (element: HTMLElement) => {
		await fireEvent.click(element);
		await settle();
	};
	return {
		onsubmit,
		kit,
		ticked: () =>
			boxes()
				.filter((box) => box.checked)
				.map((box) => box.value),
		toggle: (day: string) => click(boxes().find((box) => box.value === day)!),
		press: (name: RegExp) => click(screen.getByRole('button', { name }))
	};
};

describe('a checkbox group', () => {
	it('ticks only the values it has, not those inside them', async () => {
		const { ticked } = await setup('-14');
		expect(ticked()).toEqual(['-14']);
	});

	it('changes only the box that is clicked', async () => {
		const { ticked, toggle, kit } = await setup('-14');
		await toggle('14');
		expect(ticked()).toEqual(['-14', '14']);
		expect(kit.values.days).toBe('-14,14');
		await toggle('-14');
		expect(ticked()).toEqual(['14']);
		expect(kit.values.days).toBe('14');
	});

	it('starts empty, and gives the first one ticked without a stray comma', async () => {
		const { ticked, toggle, kit } = await setup('');
		expect(ticked()).toEqual([]);
		await toggle('1');
		expect(kit.values.days).toBe('1');
		await toggle('1');
		expect(ticked()).toEqual([]);
		expect(kit.values.days).toBe('');
	});

	it('is invalid again once nothing is ticked, when it is required', async () => {
		const { toggle } = await setup('1');
		await toggle('1');
		expect(screen.getByText(/mandatory/i)).toBeTruthy();
	});

	it('takes its start from `value`, as text or a list', async () => {
		expect((await setup('', { value: ['-14', '4'] })).ticked()).toEqual(['-14', '4']);
	});

	it('follows data passed to reset', async () => {
		const { ticked, kit } = await setup('-14');
		kit.reset({ days: '14,4' });
		await settle();
		expect(ticked()).toEqual(['4', '14']);
	});

	it('goes back to where it started on Cancel', async () => {
		const { ticked, toggle, press } = await setup('-14');
		await toggle('4');
		await toggle('-14');
		await press(/cancel/i);
		expect(ticked()).toEqual(['-14']);
	});

	it('takes values that are numbers', async () => {
		const items = [14, 1, 4].map((value) => ({ value, label: `Day ${value}` }));
		const { ticked, toggle, kit } = await setup('14', { items: items as unknown as ChoiceItem[] });
		expect(ticked()).toEqual(['14']);
		await toggle('4');
		expect(ticked()).toEqual(['14', '4']);
		expect(kit.values.days).toBe('14,4');
	});

	it('submits what is ticked', async () => {
		const { onsubmit, toggle, press } = await setup('-14');
		await toggle('1');
		await press(/save/i);
		expect(onsubmit.mock.calls[0][0].data.days).toBe('-14,1');
	});
});
