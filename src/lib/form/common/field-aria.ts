import type { AriaAttributes } from 'svelte/elements';
import type { Validator } from '$lib/types.js';

type AriaInvalid = AriaAttributes['aria-invalid'];
type AriaRequired = AriaAttributes['aria-required'];

type Field = {
	/** The field's hint, if it has one. */
	subText?: unknown;
	/** The field's error, while it has one. */
	error?: unknown;
	validations?: Validator[];
	/** The attributes the app itself put on the field: they stay, and its ids come first. */
	own?: Record<string, unknown>;
};

export const isRequired = (validations?: Validator[]) => !!validations?.includes('required');

/**
 * The ids of what FormField shows about a field: its hint, its error and, where `saysRequired`
 * is set on it, that it is required. `undefined` when there is nothing.
 */
export const describedBy = (
	id: string,
	{ subText, error, validations, own }: Field,
	saysRequired = false
) =>
	[
		own?.['aria-describedby'],
		saysRequired && isRequired(validations) && `${id}-required`,
		subText && `${id}-hint`,
		error && `${id}-error`
	]
		.filter(Boolean)
		.join(' ') || undefined;

/** What a screen reader needs to know of a field, for a control that is a textbox, a list or a radiogroup. */
export const fieldAria = (id: string, field: Field) => ({
	'aria-describedby': describedBy(id, field),
	'aria-invalid': field.error ? true : (field.own?.['aria-invalid'] as AriaInvalid),
	'aria-required': isRequired(field.validations) || (field.own?.['aria-required'] as AriaRequired)
});
