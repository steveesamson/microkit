<script lang="ts">
	import type { FileInputProps, PreviewableMedia } from '$lib/types.js';
	import { describedBy } from './common/field-aria.js';
	import FormField from './common/form-field.svelte';
	import MediaList from './common/media-list.svelte';
	import DropArea from './common/drop-area.svelte';

	let {
		errors = $bindable(),
		values = $bindable(),
		form,
		files,
		name,
		validations = [],
		label,
		labeless = false,
		subText,
		accept,
		multiple = false,
		disabled = false,
		placeholder,
		class: className,
		...rest
	}: Omit<FileInputProps, 'type'> = $props();
	// Unique per field, so labels find their control even when names repeat on a page.
	const id = $props.id();

	let instance: HTMLInputElement | undefined = $state();
	// No value binding: a file input's value can only be set to '' by script. microform keeps the
	// attached files' names in values[name] and the files themselves in values.media.
	// values.media holds every file on the form, a RichEditor's too: list only this field's, by
	// the names microform keeps as its value ("a.pdf, b.txt").
	const ownNames = $derived(
		String(values[name] ?? '')
			.split(', ')
			.filter(Boolean)
	);
	const media = $derived<PreviewableMedia[]>(
		(values.media ?? []).filter(
			(m: PreviewableMedia) => m.type === 'file' && !!m.fileName && ownNames.includes(m.fileName)
		)
	);
	const hasError = $derived(errors[name]);
	const describedby = $derived(describedBy(id, { subText, error: hasError, validations }, true));

	export const reset = () => {
		if (instance) {
			instance.value = '';
		}
	};

	const onremove = (m: PreviewableMedia) => {
		files.remove(m);
		// Lets the same file be picked again: the input only fires change when its files change.
		if (!media.length) reset();
	};
</script>

<FormField {id} saysRequired {...{ name, label, validations, labeless, subText, errors }}>
	<!-- Stays mounted while the list shows: microform forgets a field whose input goes away. -->
	<input
		type="file"
		{id}
		{name}
		{accept}
		{multiple}
		{disabled}
		{...rest}
		bind:this={instance}
		{@attach form({ validateEvent: 'change', validations, label })}
		class="sr-only"
		tabindex="-1"
		aria-hidden="true"
	/>
	{#if media.length}
		<MediaList {media} {onremove} disabled={!!disabled} />
	{:else}
		<DropArea
			input={instance}
			labelledby={`${id}-label`}
			{describedby}
			{accept}
			{multiple}
			{disabled}
			invalid={!!hasError}
			caption={placeholder}
			class={className}
		/>
	{/if}
</FormField>
