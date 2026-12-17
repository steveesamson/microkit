<script lang="ts">
	import MediaForm, { type MediaFormProps } from '../common/media-form.svelte';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';
	import VideoIcon from '$lib/icons/video.svelte';
	import { videoIsSupported } from '$lib/utils/media.svelte';

	type Props = MediaFormProps & {
		/** Show the "From Device" option. Without it, only video links can be added. */
		allowUpload?: boolean;
	};

	const { allowUpload = false, ...props }: Props = $props();

	const validateURL = (url: string) =>
		videoIsSupported(url) ? undefined : 'Unsupported video link';
</script>

<MediaForm
	{...props}
	{allowUpload}
	kind="video"
	noun="video"
	listLabel="Media"
	urlLabel="Video link (e.g. YouTube, Vimeo, TikTok, Facebook, Instagram)"
	captionLabel="Video caption"
	accept=".mp4,.webm,.mov,.avi,.wmv,.mkv"
	maxFileSizeInMB={1536}
	actionIcon={CheckmarkCircled}
	{validateURL}
>
	{#snippet preview(m)}
		{#if m.type === 'file'}
			<video class="size-10 rounded-box object-cover" src={m.url} muted preload="metadata"></video>
		{:else}
			<span class="size-10 rounded-box flex items-center justify-center bg-base-200">
				<VideoIcon size={20} />
			</span>
		{/if}
	{/snippet}
</MediaForm>
