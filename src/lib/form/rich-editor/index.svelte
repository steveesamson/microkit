<script lang="ts">
	import FormField from '$lib/form/common/form-field.svelte';
	import type {
		FormAction,
		FormErrors,
		FormValues,
		Validator,
		PreviewableMedia
	} from '$lib/types.js';
	import Editor, { type Content, type MultipleTools } from './editor.svelte';
	import './rich-editor.css';
	import { onMount } from 'svelte';
	type Tool =
		| { type: 'video'; multiple?: boolean }
		| { type: 'image'; multiple?: boolean }
		| { type: 'document'; multiple?: boolean }
		| { type: 'code'; multiple?: boolean };

	type Props = {
		errors: FormErrors;
		values: FormValues;
		form: FormAction;
		toolBarEl?: HTMLElement;
		name: string;
		placeholder?: string;
		validations?: Validator[];
		label?: string;
		value?: string;
		labeless?: boolean;
		subText?: string;
		tools?: Tool[];
		onchange?: () => void;
	};

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		label,
		value,
		labeless = false,
		subText,
		tools = [],
		toolBarEl,
		onchange
	}: Props = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let content = $derived.by<Content>(() => {
		if (values) {
			return { html: values[name] ?? '', json: values[`${name}_json`] ?? '' };
		}
		return {};
	});
	// Each listed tool switches on its toolbar button; `multiple` says whether its dialog takes several items.
	let availableTools = $derived(
		Object.fromEntries(tools.map((tool) => [tool.type, true])) as Partial<
			Record<Tool['type'], boolean>
		>
	);
	let multiple = $derived(
		Object.fromEntries(tools.map((tool) => [tool.type, !!tool.multiple])) as MultipleTools
	);

	const onChange = (data: Content) => {
		const { json, html } = data;

		if (html === '<p><br></p>') {
			values[name] = '';
			values[`${name}_json`] = '';
		} else {
			values[name] = html;
			values[`${name}_json`] = json;
		}
		if (onchange) {
			onchange();
		}
	};
	const onMedia = (data: PreviewableMedia[]) => {
		values[`${name}_media`] = data;
	};

	$effect(() => {
		if (values[name] && values[name] === '<p><br></p>') {
			values[name] = '';
			values[`${name}_json`] = '';
		}
	});
	let hasError = $derived(errors[name]);
	onMount(() => {
		if (value && !values[name]) {
			values[name] = value;
		}
		if (content) {
			const { html = '', json = '' } = content;
			values[name] = html;
			values[`${name}_json`] = json;
		}
	});
</script>

<FormField {id} {...{ name, errors, validations, labeless, label, subText }}>
	<Editor
		labelledby={`${id}-label`}
		{...availableTools}
		{multiple}
		{hasError}
		{form}
		{validations}
		{content}
		{name}
		{label}
		{placeholder}
		onchange={onChange}
		onmedia={onMedia}
		{toolBarEl}
	/>
</FormField>
