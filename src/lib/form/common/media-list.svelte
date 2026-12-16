<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import type { PreviewableMedia } from '$lib/types.js';
	import Prompt from '$lib/common/prompt.svelte';
	import Bin from '$lib/icons/bin.svelte';
	import { icon } from '$lib/utils/quill/FileIcon.js';

	type Props = {
		/** The items to list: usually a form's `values.media`. */
		media: PreviewableMedia[];
		/** Called with an item once its removal is confirmed: usually microform's `files.remove`. */
		onremove: (m: PreviewableMedia) => void;
		/** What one item is called, in the remove prompt and in a button's label. */
		noun?: string;
		/** Heading above the items; none without it. */
		label?: string;
		disabled?: boolean;
		/** Renders one item's thumbnail. By default: the image for an image, else a file-type icon. */
		preview?: Snippet<[PreviewableMedia]>;
		class?: ClassValue;
	};

	const {
		media,
		onremove,
		noun = 'file',
		label,
		disabled = false,
		preview,
		class: className
	}: Props = $props();

	let deleting = $state<PreviewableMedia>();

	const onyes = () => {
		if (!deleting) return;
		const item = deleting;
		deleting = undefined;
		onremove(item);
	};
</script>

{#if media.length}
	<ul class={['list rounded-box', className]}>
		{#if label}
			<li class="p-2 pb-2 text-xs opacity-60 tracking-wide text-left font-semibold">{label}</li>
		{/if}
		{#each media as m (m.url)}
			<li class="list-row items-center border border-base-content/5 p-2 m-px drop-shadow-0">
				<div>
					{#if preview}
						{@render preview(m)}
					{:else if m.kind === 'image'}
						<img class="size-10 rounded-box object-cover" alt={m.fileName ?? m.url} src={m.url} />
					{:else}
						<span class="size-10 rounded-box flex items-center justify-center bg-base-200">
							<!-- icon() only returns fixed SVG markup chosen by file type, never user data -->
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html icon(m.fileType)}
						</span>
					{/if}
				</div>
				<div>
					<p class="line-clamp-1 text-left">{m.fileName ?? m.url}</p>
				</div>
				<button
					type="button"
					class="btn btn-square btn-ghost"
					aria-label={`Remove ${m.fileName ?? noun}`}
					{disabled}
					onclick={() => (deleting = m)}
				>
					<Bin class="h-[1em] w-[1em]" />
				</button>
			</li>
		{/each}
	</ul>
{/if}
<Prompt
	show={!!deleting}
	title={`Remove ${noun}`}
	{onyes}
	onno={() => (deleting = undefined)}
	yesLabel="Remove"
	noLabel="Cancel"
>
	Are you sure you want to remove {deleting?.fileName ?? `this ${noun}`}?
</Prompt>
