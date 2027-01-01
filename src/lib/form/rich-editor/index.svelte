<script lang="ts">
	import FormField from '$lib/form/common/form-field.svelte';
	import { fieldAria } from '$lib/form/common/field-aria.js';
	import type {
		FormAction,
		FormErrors,
		FormValues,
		Validator,
		MediaKind,
		PendingUploads,
		PreviewableMedia
	} from '$lib/types.js';
	import Editor, { type Content, type MultipleTools } from './editor.svelte';
	import './rich-editor.css';
	import { syncRemovedUploads } from '$lib/utils/quill/removed-uploads.js';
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
		/**
		 * The form's microform `files`. Files picked from the device in the media dialogs go on it,
		 * so the form's submit hands them over to upload, and uploaded files taken out of the editor
		 * are removed through it, so the submit lists them in `files.removed`. Without it, picked
		 * files are only shown and removals are not tracked.
		 */
		files?: PendingUploads;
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
		files,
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
	// The files this editor put on the form: only those are its to take off again.
	// Bookkeeping only, never shown: no need for a reactive SvelteSet.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const added = new Set<string>();
	// A file of a name already on the form (microform keeps one per name) is that one again.
	const onFile = (file: File, kind: MediaKind): PreviewableMedia | undefined => {
		const media = files?.add(file, kind);
		if (media) {
			added.add(media.url);
			return media;
		}
		return (values.media as PreviewableMedia[] | undefined)?.find(
			(m) => m.type === 'file' && m.fileName === file.name
		);
	};
	const onFileRemoved = (media: PreviewableMedia) => {
		if (!added.delete(media.url)) return;
		files?.remove(media);
	};
	// Uploaded files taken out of the editor go off the form through `files`, so the submit lists
	// them in files.removed; undo puts them back.
	const onRemoved = syncRemovedUploads(
		() => files,
		() => values.media as PreviewableMedia[] | undefined
	);

	$effect(() => {
		if (values[name] && values[name] === '<p><br></p>') {
			values[name] = '';
			values[`${name}_json`] = '';
		}
	});
	let hasError = $derived(errors[name]);
	const aria = $derived(fieldAria(id, { subText, error: hasError, validations }));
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
		{aria}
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
		onfile={files ? onFile : undefined}
		onfileremoved={onFileRemoved}
		onremoved={onRemoved}
		{toolBarEl}
	/>
</FormField>
