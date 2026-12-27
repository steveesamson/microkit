<script lang="ts">
	import type { Params } from '@steveesamson/microform';
	import ImageForm from '$lib/form/rich-editor/image-form.svelte';
	import VideoForm from '$lib/form/rich-editor/video-form.svelte';
	import DocumentForm from '$lib/form/rich-editor/document-form.svelte';

	type Kind = 'image' | 'video' | 'document';
	type Props = { kind: Kind };
	const { kind }: Props = $props();

	let result = $state<Params>();
	// Remounting the form (via the key) gives a fresh, empty form after a submit or cancel.
	let round = $state(0);

	const onsubmit = (data: Params) => {
		// File objects don't print as JSON: show each pending file's name and size instead.
		const { files = [], ...embed } = data;
		result = { ...embed, files: (files as File[]).map((f) => `${f.name} (${f.size} bytes)`) };
		round += 1;
	};
	const oncancel = () => {
		result = undefined;
		round += 1;
	};
</script>

<div class="not-prose card mx-auto my-4 max-w-xl border border-base-300 bg-base-200 p-6">
	{#key round}
		{#if kind === 'image'}
			<ImageForm {onsubmit} {oncancel} multiple caption />
		{:else if kind === 'video'}
			<VideoForm {onsubmit} {oncancel} allowUpload caption />
		{:else}
			<DocumentForm {onsubmit} {oncancel} multiple caption />
		{/if}
	{/key}
	{#if result}
		<pre class="text-xs bg-base-200 rounded-box p-3 mt-2 overflow-x-auto"><code
				>{JSON.stringify(result, null, 2)}</code
			></pre>
	{/if}
</div>
