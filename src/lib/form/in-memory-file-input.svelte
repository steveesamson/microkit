<script lang="ts">
	import { onMount } from 'svelte';
	import { describedBy } from '$lib/form/common/field-aria.js';
	import FormField from '$lib/form/common/form-field.svelte';
	import Download from '$lib/icons/download.svelte';
	import DropArea from '$lib/form/common/drop-area.svelte';
	import FileHint from '$lib/form/common/file-hint.svelte';
	import type { FormAction, FormErrors, FormValues, Validator, IconType } from '$lib/types.js';

	type Props = {
		errors: FormErrors;
		values: FormValues;
		form: FormAction;
		name: string;
		placeholder?: string;
		validations?: Validator[];
		label?: string;
		labeless?: boolean;
		caption?: string;
		icon?: IconType;
		accept?: string;
		maxFileSizeInMB?: number;
		multiple?: boolean;
		onfiles?: (fileNames: File[]) => void;
	};

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		name,
		placeholder = '',
		validations = [],
		label,
		labeless = false,
		multiple = false,
		caption,
		icon = { Icon: Download, size: 16, label: 'clip', presentation: true },
		accept = '*',
		maxFileSizeInMB = 0,
		onfiles,
		...rest
	}: Props = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	const setValue = (key: string, val: unknown) => {
		values[key] = val;
	};

	let fileInput: HTMLInputElement | undefined = $state(),
		fileNames: File[] = $state([]);
	const hasError = $derived(errors[name]);
	const describedby = $derived(
		describedBy(id, { subText: maxFileSizeInMB, error: hasError, validations }, true)
	);

	const onSelect = (e: Event) => {
			const { files } = e.target as HTMLInputElement;
			fileNames = Array.from(files ?? []);

			validate();
		},
		validate = () => {
			const files = fileNames.map((f: File) => f.name).join(',');
			setValue(name, files);
			if (onfiles) {
				onfiles(fileNames);
			}
		};
	onMount(() => {
		if (maxFileSizeInMB) {
			validations.push(`file-size-mb:${maxFileSizeInMB}`);
			// const info = `<small>(max file size: ${maxFileSizeInMB}MB)</small>`;
			// label = label ? `${label}${info}` : `${makeName(name)}${info}`;
		}
	});
</script>

{#snippet hint()}
	<FileHint {maxFileSizeInMB} />
{/snippet}

<FormField
	{id}
	saysRequired
	{...{ name, label, validations, labeless, errors }}
	subText={maxFileSizeInMB ? hint : undefined}
>
	<input
		{...rest}
		type="file"
		{id}
		{placeholder}
		{name}
		{accept}
		{multiple}
		bind:this={fileInput}
		onchange={onSelect}
		{@attach form({ name, validations, validateEvent: 'change', label })}
		class="w-full invisible h-px"
	/>
	<DropArea
		input={fileInput}
		labelledby={`${id}-label`}
		{describedby}
		{accept}
		{multiple}
		invalid={!!hasError}
		{caption}
		Icon={icon.Icon}
	/>
</FormField>
