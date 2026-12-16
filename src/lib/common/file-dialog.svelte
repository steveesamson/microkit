<script lang="ts" module>
	import type { FormMedia } from '$lib/types.js';
	export type MediaDialog = {
		type: 'video' | 'image' | 'doc' | 'avatar' | 'hero' | 'code';
		title: string;
		multiple?: boolean;
		media?: FormMedia;
	};
</script>

<script lang="ts">
	import type { Params } from '@steveesamson/microform';
	import Dialog from './dialog.svelte';
	import DocumentForm from '../form/rich-editor/document-form.svelte';
	import ImageForm from '../form/rich-editor/image-form.svelte';
	import VideoForm from '../form/rich-editor/video-form.svelte';
	import CodeForm from '../form/rich-editor/code-form.svelte';

	type Props = {
		title?: string;
		defaultValues?: Params;
		kind?: 'video' | 'image' | 'doc' | 'avatar' | 'hero' | 'code';
		captionText?: string;
		show?: boolean;
		multiple?: boolean;
		onclose: () => void;
		onsubmit: (data: Params) => void;
	};

	let {
		title,
		kind,
		defaultValues,
		captionText,
		show = false,
		multiple = false,
		onclose,
		onsubmit
	}: Props = $props();
</script>

<Dialog title={title!} {onclose} {show}>
	<div class="formWrapper text-center px-8 py-4">
		{#if kind === 'video'}
			<VideoForm {onsubmit} oncancel={onclose} {multiple} caption allowUpload />
		{/if}
		{#if ['image', 'avatar', 'hero'].includes(kind!)}
			<ImageForm {onsubmit} oncancel={onclose} {multiple} caption />
		{/if}
		{#if kind === 'doc'}
			<DocumentForm {onsubmit} oncancel={onclose} {multiple} hint={captionText} caption />
		{/if}
		{#if kind === 'code'}
			<CodeForm {onsubmit} oncancel={onclose} {defaultValues} />
		{/if}
	</div>
</Dialog>

<!-- <style>
	.formWrapper {
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
	}
	@media screen and (min-width: 400px) {
		.formWrapper {
			width: 350px;
		}
	}

	@media screen and (min-width: 600px) {
		.formWrapper {
			width: 450px;
		}
	}
</style> -->
