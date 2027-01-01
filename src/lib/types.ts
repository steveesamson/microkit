import type { Component } from 'svelte';
import type { ClassValue, HTMLInputAttributes, HTMLSelectAttributes } from 'svelte/elements';
import type {
	FormAction,
	FormErrors,
	FormValues,
	InputTypes,
	MediaKind,
	Params,
	PendingUploads,
	PreviewableMedia,
	Validator
} from '@steveesamson/microform';

// Core's types, so components can import everything from one place.
export type * from '@steveesamson/microform';

export type ElementType = 'input' | 'select' | 'textarea';

export type HexColor =
	'limegreen' | 'orange' | 'tomato' | `#${string}` | `--${string}` | `var(--${string})`;
export type FieldTypes = 'Standard' | 'Popover' | 'Checkable';
export type FileTypes =
	| 'csv-file'
	| 'xls-file'
	| 'xlsx-file'
	| 'txt-file'
	| 'pdf-file'
	| 'image'
	| 'png-file'
	| 'bmp-file'
	| 'jpg-file'
	| 'jpeg-file'
	| 'doc-file'
	| 'zip-file'
	| 'docx-file';

export type IconComponent = Params & {
	size?: number;
};
export type IconType = {
	size?: number;
	class?: ClassValue;
	Icon: Component<IconComponent>;
	label: string;
	disable?: boolean;
	presentation?: boolean;
};
export type Checkable = {
	checked: boolean;
	size?: number;
	label?: string;
	id?: string;
};
export type EmbedVideoType = 'yt' | 'tt' | 'vm' | 'fb' | 'ig' | 'file';
export type FormMedia = {
	id: string;
	oldValue?: string;
	type: MediaKind;
	storeName: string;
};
export type Media = {
	id?: string;
	type: EmbedVideoType;
	source: string[];
	variant: string;
	vid: string;
	kind: MediaKind;
	caption: string;
	allow: string;
	index?: number;
	files?: File[];
	link?: string;
};

export type ClickData = {
	node: HTMLElement;
	media: PreviewableMedia[];
};
export type EmbedableMedia = {
	id: string;
	media: PreviewableMedia[];
	caption?: string;
};
export type EmbedableCode = {
	id: string;
	language: string;
	body: string;
};

// ---------------------------------------------------------------------------
// Input: one component, its props picked by `type`.
// ---------------------------------------------------------------------------

/** What every field shares: the form it registers with, and its label, hint and rules. */
export type FieldBaseProps = {
	/** The `form` action from `uform()`. */
	form: FormAction;
	/** The form's values. Use `bind:values`. */
	values: FormValues;
	/** The form's errors. Use `bind:errors`. */
	errors: FormErrors;
	/** The key the value is stored under in `values`. */
	name: string;
	/** The label. Defaults to `name`, made readable. */
	label?: string;
	/** A hint shown under the label. */
	subText?: string;
	/** Hide the label and hint. */
	labeless?: boolean;
	/** Rules to check, e.g. `['required', 'minlen:8']`. */
	validations?: Validator[];
	/** Extra classes for the field: the `<input>`, or a group's box for radio and checkbox. */
	class?: ClassValue;
};

/** The `type`s that draw a plain text-like `<input>`. */
export type TextInputType = Exclude<InputTypes, 'hidden' | 'password' | 'file'>;

/** Attributes Input sets itself, so they can't be passed through to the `<input>`. */
type OwnedAttributes = 'type' | 'name' | 'id' | 'value' | 'class' | 'form' | 'placeholder';

/** `type` is a text-like type, or left out for `'text'`. */
export type TextInputProps = FieldBaseProps &
	Omit<HTMLInputAttributes, OwnedAttributes> & {
		/** Defaults to `'text'`. */
		type?: TextInputType;
		placeholder?: string;
		/** Starting value, written to `values` when the field mounts. */
		value?: string | number;
		/** Icon at the start of the field. */
		iconBefore?: IconType;
		/** Icon at the end of the field. */
		iconAfter?: IconType;
		/** Turns `iconBefore` into a button. */
		oniconBefore?: () => void;
		/** Turns `iconAfter` into a button. */
		oniconAfter?: () => void;
	};

/** `type="password"`: a password field with a show/hide toggle. */
export type PasswordInputProps = FieldBaseProps & {
	type: 'password';
	placeholder?: string;
	/** What a browser may fill in, e.g. `'new-password'`. Defaults to `'off'`. */
	autocomplete?: HTMLInputAttributes['autocomplete'];
	/** Starting value, written to `values` when the field mounts. */
	value?: string;
};

/**
 * `type="file"`: a drop area that also opens the file picker when clicked. Each file dropped or
 * picked goes into `values.media`, which then shows as a list in place of the drop area; the value
 * is the files' names, and the files come to submit in `files`. Use `accept` and `multiple` as on
 * any `<input type="file">`; dropped files are checked against `accept` too.
 */
export type FileInputProps = FieldBaseProps &
	Omit<HTMLInputAttributes, OwnedAttributes | 'files'> & {
		type: 'file';
		/** microform()'s `files`: removes an item from the list. */
		files: PendingUploads;
		/** Text in the drop area. */
		placeholder?: string;
	};

/** `type="hidden"`: a value that is submitted but not shown. */
export type HiddenInputProps = Pick<FieldBaseProps, 'form' | 'values' | 'errors' | 'name'> & {
	type: 'hidden';
	/** Starting value, written to `values` when the field mounts. */
	value?: string | number;
};

/** One choice in a radio or checkbox group: any object, read through `labelKey` and `valueKey`. */
export type ChoiceItem = Params;

/** What radio and checkbox groups share. */
export type ChoiceProps<T extends ChoiceItem = ChoiceItem> = FieldBaseProps & {
	/** The choices. */
	items: T[];
	/** Item key shown next to each choice. Defaults to `'label'`. */
	labelKey?: keyof NoInfer<T> & string;
	/** Item key used as the value. Values must be unique. Defaults to `'value'`. */
	valueKey?: keyof NoInfer<T> & string;
	/** Lay the choices out in a row. */
	inline?: boolean;
	/** Called when a choice is checked or unchecked. */
	onchange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
};

/** `type="radio"`: one choice from a group. The value is the chosen item's value. */
export type RadioInputProps<T extends ChoiceItem = ChoiceItem> = ChoiceProps<T> & {
	type: 'radio';
	/** The choice selected at start. */
	value?: string;
};

/**
 * `type="checkbox"`: several choices from a group. The value is the checked values joined by
 * commas, e.g. `'jrice,pando'`.
 */
export type CheckboxInputProps<T extends ChoiceItem = ChoiceItem> = ChoiceProps<T> & {
	type: 'checkbox';
	/** The choices checked at start: `'jrice,pando'` or `['jrice', 'pando']`. */
	value?: string | string[];
};

/** Input's props: which ones apply depends on `type`. */
export type InputProps<T extends ChoiceItem = ChoiceItem> =
	| TextInputProps
	| PasswordInputProps
	| FileInputProps
	| HiddenInputProps
	| RadioInputProps<T>
	| CheckboxInputProps<T>;

/** Select's props. `labelKey` and `valueKey` must be keys of the items. */
export type SelectProps<T extends ChoiceItem = ChoiceItem> = FieldBaseProps & {
	/** The options. */
	items: T[];
	/** Item key shown as the option text. Defaults to `'label'`. */
	labelKey?: keyof NoInfer<T> & string;
	/** Item key used as the option value. Values must be unique. Defaults to `'value'`. */
	valueKey?: keyof NoInfer<T> & string;
	/** Text of the empty first option. */
	placeholder?: string;
	/** What a browser may fill in, e.g. `'country'`. Not set by default. */
	autocomplete?: HTMLSelectAttributes['autocomplete'];
	/** Starting value, written to `values` when the field mounts. */
	value?: string | number;
};

/**
 * What `Toast` shows: `value` as a success, `error` as an error. It must be reactive for the toast
 * to update. svesta's `useEvents<string>()` returns one.
 */
export type ToastEvent = {
	readonly value?: string;
	readonly error?: string;
	clear(): void;
};
