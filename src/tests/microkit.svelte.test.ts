import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import type { Params } from '@steveesamson/microform';
import type { Microkit } from '$lib/index.js';
import KitForm from './kit-form.svelte';
import KitFieldAlone from './kit-field-alone.svelte';

const start = { name: '', email: '', country: '' };

/** microform validates asynchronously: give it a moment after each change. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

const setup = async (data: Params = start) => {
	const onsubmit = vi.fn();
	let kit!: Microkit<Params>;
	render(KitForm, { data, onsubmit, onready: (k) => (kit = k) });
	await settle();
	const field = (label: string) =>
		screen.getByLabelText(label, { exact: false }) as HTMLInputElement | HTMLSelectElement;
	const save = () => screen.getByRole('button', { name: /save/i }) as HTMLButtonElement;
	const cancel = () => screen.getByRole('button', { name: /cancel/i });
	const type = async (label: string, value: string) => {
		await fireEvent.input(field(label), { target: { value } });
		await settle();
	};
	const click = async (button: HTMLElement) => {
		await fireEvent.click(button);
		await settle();
	};
	return { onsubmit, kit: () => kit, field, save, cancel, type, click };
};

describe('ukit()', () => {
	it('wires the fields inside <Form> to the form', async () => {
		const { kit, type } = await setup();
		await type('Name', 'Ada');
		await type('Email', 'ada@example.com');
		expect(kit().values).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
	});

	it('keeps Save disabled until the form is valid', async () => {
		const { save, type } = await setup();
		expect(save().disabled).toBe(true);
		await type('Name', 'Ada');
		await type('Email', 'not an email');
		expect(save().disabled).toBe(true);
		await type('Email', 'ada@example.com');
		expect(save().disabled).toBe(false);
	});

	it('shows a field error from its validations', async () => {
		const { type } = await setup();
		await type('Email', 'nope');
		expect(await screen.findByText(/valid email/i)).toBeTruthy();
	});

	it('submits the values', async () => {
		const { onsubmit, save, type, click } = await setup();
		await type('Name', 'Ada');
		await type('Email', 'ada@example.com');
		await click(save());
		expect(onsubmit).toHaveBeenCalledOnce();
		expect(onsubmit.mock.calls[0][0].data).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
	});

	it('resets to the starting data on Cancel', async () => {
		const { cancel, field, type, click } = await setup({ ...start, name: 'Grace' });
		await type('Name', 'Ada');
		await click(cancel());
		expect(field('Name').value).toBe('Grace');
	});

	it('loads data passed to reset, and Cancel comes back to it', async () => {
		const { cancel, field, kit, save, type, click } = await setup();
		kit().reset({ name: 'Ada', email: 'ada@example.com', country: 'GH' });
		await settle();
		expect(field('Name').value).toBe('Ada');
		expect(field('Country').value).toBe('GH');
		expect(save().disabled).toBe(false);

		await type('Name', 'Changed');
		await click(cancel());
		expect(field('Name').value).toBe('Ada');
	});

	it('refuses a field outside <Form>', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(() => render(KitFieldAlone)).toThrow(/must be inside a <Form>/);
	});
});

describe('field labels', () => {
	it('name each control, with unique ids', async () => {
		render(KitForm, { data: start, onsubmit: vi.fn() });
		render(KitForm, { data: start, onsubmit: vi.fn() });
		const names = screen.getAllByLabelText('Name', { exact: false }) as HTMLInputElement[];
		expect(names).toHaveLength(2);
		expect(names[0].id).not.toBe(names[1].id);
		expect(screen.getAllByRole('combobox', { name: /country/i })).toHaveLength(2);
	});
});
