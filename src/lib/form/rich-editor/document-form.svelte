<script lang="ts">
	import MediaForm, { type MediaFormProps } from '../common/media-form.svelte';

	type Props = MediaFormProps & {
		/** Hint shown in the file picker. */
		hint?: string;
	};

	const {
		defaultValues = { type: 'file' },
		actionLabel = 'Attach',
		multiple = false,
		hint,
		...props
	}: Props = $props();
</script>

<MediaForm
	{...props}
	{defaultValues}
	{actionLabel}
	{multiple}
	{hint}
	kind="doc"
	noun="document"
	listLabel="Documents"
	urlLabel="Document URL"
	captionLabel="Document caption"
	fileLabel="Documents"
	accept=".doc,.docx,.pdf,.xls,.xlsx,.txt,.csv,.conf,.properties"
	maxFileSizeInMB={3}
/>
