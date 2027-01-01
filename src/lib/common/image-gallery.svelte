<script lang="ts">
	import Dialog from './dialog.svelte';
	import ChevronLeft from '$lib/icons/chevron-left.svelte';
	import ChevronRight from '$lib/icons/chevron-right.svelte';
	import type { PreviewableMedia } from '$lib/types.js';

	/** `alt` says what the image shows, for who cannot see it. Left out, its file name is read. */
	type GalleryImage = PreviewableMedia & { alt?: string };
	type Props = {
		/** The images to page through. */
		media: GalleryImage[];
		/** Which image shows first, by position in `media`. */
		start?: number;
		caption?: string;
		show?: boolean;
		onclose: () => void;
	};
	const { media = [], start = 0, caption, show = false, onclose }: Props = $props();

	let index = $state(0);
	const current = $derived(media[index]);
	const many = $derived(media.length > 1);

	// Each opening starts on the image it was opened on.
	$effect(() => {
		if (show) index = Math.min(Math.max(0, start), Math.max(0, media.length - 1));
	});

	const go = (step: number) => {
		if (!media.length) return;
		index = (index + step + media.length) % media.length;
	};
	const onKeyDown = (e: KeyboardEvent) => {
		if (!show || !many) return;
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			go(-1);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			go(1);
		}
	};
	// Keep the current thumbnail in sight as the gallery pages through a long strip.
	const followCurrent = (node: HTMLElement, isCurrent: boolean) => {
		const reveal = (on: boolean) => {
			if (on) node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		};
		reveal(isCurrent);
		return { update: reveal };
	};
</script>

<svelte:window onkeydown={onKeyDown} />

<Dialog title={caption || 'Images'} {show} {onclose} closeOnBackdrop class="w-11/12 max-w-5xl">
	{#snippet headerExtra()}
		{#if many}
			<span class="text-sm text-base-content/60" aria-live="polite">
				{index + 1} of {media.length}
			</span>
		{/if}
	{/snippet}

	<div class="relative flex items-center justify-center bg-base-200 rounded-box mt-4 p-4">
		{#if current}
			<img
				src={current.url}
				alt={current.alt ?? current.fileName ?? `Image ${index + 1} of ${media.length}`}
				class="max-h-[60vh] max-w-full object-contain rounded-box"
			/>
		{/if}
		{#if many}
			<button
				type="button"
				class="btn btn-circle btn-sm absolute left-3 top-1/2 -translate-y-1/2"
				onclick={() => go(-1)}
				aria-label="Previous image"
			>
				<ChevronLeft class="w-3 h-3" />
			</button>
			<button
				type="button"
				class="btn btn-circle btn-sm absolute right-3 top-1/2 -translate-y-1/2"
				onclick={() => go(1)}
				aria-label="Next image"
			>
				<ChevronRight class="w-3 h-3" />
			</button>
		{/if}
	</div>

	{#if many}
		<ul class="flex gap-2 overflow-x-auto pt-3 pb-1 px-1" aria-label="All images">
			{#each media as item, i (item.url)}
				<li class="shrink-0" use:followCurrent={i === index}>
					<button
						type="button"
						class={[
							'block size-16 rounded-box overflow-hidden ring-offset-2 ring-offset-base-100',
							i === index ? 'ring-2 ring-primary' : 'opacity-60 hover:opacity-100'
						]}
						onclick={() => (index = i)}
						aria-label={`Show image ${i + 1} of ${media.length}${item.alt ? `: ${item.alt}` : ''}`}
						aria-current={i === index}
					>
						<img src={item.url} alt="" class="size-full object-cover" />
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</Dialog>
