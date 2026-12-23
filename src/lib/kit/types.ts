import type {
	Component,
	ComponentConstructorOptions,
	ComponentProps,
	SvelteComponent
} from 'svelte';
import type Textarea from '$lib/form/textarea.svelte';
import type RichText from '$lib/form/rich-text.svelte';
import type RichEditor from '$lib/form/rich-editor/index.svelte';
import type ReadOnly from '$lib/form/read-only.svelte';
import type FormButtons from '$lib/form/form-buttons.svelte';
import type { HTMLFormAttributes } from 'svelte/elements';
import type {
	FormErrors,
	FormOptions,
	FormSanity,
	FormSubmit,
	FormValues,
	Params,
	PendingUploads,
	MicroFormReturn
} from '@steveesamson/microform';
import type { ChoiceItem, InputProps, SelectProps } from '$lib/types.js';

/** The props the kit supplies itself, so a kit field never takes them. */
type Supplied = 'form' | 'values' | 'errors' | 'files';

/**
 * A field's props inside a kit: no `form`, `values` or `errors`, and `name` limited to `N`.
 * Distributes over unions, so Input's props stay picked by `type`.
 */
export type KitFieldProps<P, N extends string = string> = P extends unknown
	? Omit<P, Supplied | 'name'> & { name: N }
	: never;

/** `<Form>`'s props. */
export type KitFormProps = Omit<HTMLFormAttributes, 'onsubmit'> & {
	/** Called with `{ data, files }` when the form is valid and submitted. */
	onsubmit: FormSubmit;
	children: import('svelte').Snippet;
};

/** Each kit field's props, by field: `name` limited to `N`, items of type `I`. */
type KitPropsOf<I extends ChoiceItem, N extends string> = {
	input: KitFieldProps<InputProps<I>, N>;
	select: KitFieldProps<SelectProps<I>, N>;
};

/**
 * A kit field component, generic over its items. Shaped like Svelte's own generic components
 * (a generic constructor as well as a generic call): editors and svelte-check then infer the
 * items from `items` and check `labelKey` and `valueKey` against them.
 */
interface KitField<Field extends keyof KitPropsOf<ChoiceItem, string>, N extends string, Exports> {
	new <I extends ChoiceItem = ChoiceItem>(
		options: ComponentConstructorOptions<KitPropsOf<I, N>[Field]>
	): SvelteComponent<KitPropsOf<I, N>[Field]> & Exports;
	<I extends ChoiceItem = ChoiceItem>(internal: unknown, props: KitPropsOf<I, N>[Field]): Exports;
}

/** The kit's Input: `name` must be one of the form's fields. */
export type KitInput<N extends string> = KitField<'input', N, { reset: () => void }>;

/** The kit's Select: `name` must be one of the form's fields. */
export type KitSelect<N extends string> = KitField<'select', N, Record<string, never>>;

/** A kit field that isn't generic: its own props, less what the kit supplies, `name` limited to `N`. */
type KitPlainField<P, N extends string> = Component<KitFieldProps<P, N>>;

/** FormButtons in a kit form: `ok` defaults to the form being valid, `oncancel` to reset. */
export type KitFormButtonsProps = Omit<
	ComponentProps<typeof FormButtons>,
	'ok' | 'oncancel' | 'busy'
> & {
	/** Enables submit. Defaults to the form being valid (`sanity.ok`). */
	ok?: boolean;
	/** Cancel button handler. Defaults to resetting the form. */
	oncancel?: () => void;
	/** Show the spinner instead of the submit button. Defaults to `false`. */
	busy?: boolean;
};

/** What microkit() takes: the same as microform(). */
export type MicrokitProps<T extends Params> = {
	/** The form's fields and their starting values. Field names are checked against its keys. */
	data?: T;
	options?: FormOptions;
};

/** What microkit() returns. */
export type Microkit<T extends Params> = {
	/** The <form>. Every kit field must be inside it. Needs no props but `onsubmit`. */
	Form: Component<KitFormProps>;
	Input: KitInput<keyof T & string>;
	Select: KitSelect<keyof T & string>;
	Textarea: KitPlainField<ComponentProps<typeof Textarea>, keyof T & string>;
	RichText: KitPlainField<ComponentProps<typeof RichText>, keyof T & string>;
	RichEditor: KitPlainField<ComponentProps<typeof RichEditor>, keyof T & string>;
	/** Shows a value; not part of the form, so its `name` is free. */
	ReadOnly: typeof ReadOnly;
	/** Cancel and submit buttons, wired to the form's validity and reset. */
	FormButtons: Component<KitFormButtonsProps>;
	/** The form's values, read-only: use them to show or hide parts of the form. */
	readonly values: Readonly<FormValues>;
	/** The form's errors, read-only. */
	readonly errors: Readonly<FormErrors>;
	/** `sanity.ok` is true when the form is valid. */
	sanity: FormSanity;
	/**
	 * Puts the form back to its starting `data`, clearing the errors. Given new data, it makes that
	 * the starting data first: use it to load values that arrive after the form is shown.
	 */
	reset: (data?: T) => void;
	/** The form's media list. */
	files: PendingUploads;
	/** The raw `form` attachment, for registering a custom field inside <Form>: `{@attach field({ ... })}`. */
	field: MicroFormReturn['form'];
};
