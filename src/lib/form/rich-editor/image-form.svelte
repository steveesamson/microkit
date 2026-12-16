<script lang="ts">
	import MediaForm, { type MediaFormProps } from '../common/media-form.svelte';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';

	const props: MediaFormProps = $props();
</script>

<MediaForm
	{...props}
	kind="image"
	noun="image"
	listLabel="Media"
	urlLabel="Image URL"
	captionLabel="Image caption"
	accept=".png,.jpg,.bmp,.jpeg,.gif"
	maxFileSizeInMB={3}
	actionIcon={CheckmarkCircled}
/>
