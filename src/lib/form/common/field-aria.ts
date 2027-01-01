import type { Validator } from '$lib/types.js';

type Field = {
	/** The field's hint, if it has one. */
	subText?: unknown;
	/** The field's error, while it has one. */
	error?: unknown;
	validations?: Validator[];
	/** Ids the app itself describes the field by: they come first. */
	describedby?: string | null;
};

export const isRequired = (validations?: Validator[]) => !!validations?.includes('required');

/**
 * The ids of what FormField shows about a field: its hint, its error and, where `saysRequired`
 * is set on it, that it is required. `undefined` when there is nothing.
 */
export const describedBy = (
	id: string,
	{ subText, error, validations, describedby }: Field,
	saysRequired = false
) =>
	[
		describedby,
		saysRequired && isRequired(validations) && `${id}-required`,
		subText && `${id}-hint`,
		error && `${id}-error`
	]
		.filter(Boolean)
		.join(' ') || undefined;

/** What a screen reader needs to know of a field, for a control that is a textbox, a list or a radiogroup. */
export const fieldAria = (id: string, field: Field) => ({
	'aria-describedby': describedBy(id, field),
	'aria-invalid': field.error ? true : undefined,
	'aria-required': isRequired(field.validations) || undefined
});
