<script lang="ts">
	import type { Params } from '@steveesamson/microform';
	import Clip from '$lib/icons/clip.svelte';

	type Props = {
		toolbar?: HTMLElement;
		video: boolean;
		image: boolean;
		document: boolean;
		code?: boolean;
		link?: boolean;
		quote?: boolean;
	} & Params;

	let {
		toolbar = $bindable(),
		video = false,
		image = false,
		document = false,
		code = false,
		link = false,
		quote = false,
		...rest
	}: Props = $props();
</script>

<div {...rest} class="myToolbar bg-base-100 rounded-t-box" bind:this={toolbar}>
	<span class="ql-formats flex flex-row items-center">
		<select class="ql-header" aria-label="text style">
			<option value="1"></option>
			<option value="2"></option>
			<option value="3"></option>
			<option value="4"></option>
			<option value="5"></option>
			<option value="6"></option>
			<option selected></option>
		</select>
		<button class="ql-bold" aria-label="bold"></button>
		<button class="ql-italic" aria-label="italic"></button>
		<button class="ql-underline" aria-label="underline"></button>
		<button class="ql-strike" aria-label="strike"></button>
		<button class="ql-list" aria-label="bullet list" value="bullet"></button>
		<button class="ql-list" aria-label="ordered list" value="ordered"></button>
		{#if link}
			<button class="ql-link" aria-label="insert link" title="Insert link"></button>
		{/if}
		{#if quote}
			<button class="ql-blockquote" aria-label="insert blockquote" title="Insert blockquote"
			></button>
		{/if}
		{#if code}
			<button class="ql-code-block" aria-label="insert codeblock" title="Insert codeblock"></button>
		{/if}
		{#if image}
			<button class="ql-image" aria-label="insert image" title="Insert image"></button>
		{/if}
		{#if video}
			<button class="ql-video" aria-label="insert video" title="Insert video"></button>
		{/if}
		{#if document}
			<button
				type="button"
				class="ql-document"
				aria-label="insert document"
				title="Insert document"
			>
				<Clip class="w-4 h-4 ql-fill" />
			</button>
		{/if}
	</span>
</div>

<!-- <style>
	.myToolbar {
		margin: 0px 16px;
		width: 100%;
		pointer-events: all;
		& span {
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: center;
			flex-wrap: wrap;
			gap: 0.35rem;

			& button {
				float: unset;
				margin: unset;
			}
		}
	}

	button {
		color: var(--color-base-content);
	}
</style> -->
