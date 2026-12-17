<script lang="ts">
	import { fade } from 'svelte/transition';
	import Cancel from '$lib/icons/cancel.svelte';
	import ChevronLeft from '$lib/icons/chevron-left.svelte';
	import ChevronRight from '$lib/icons/chevron-right.svelte';
	import type { PreviewableMedia } from '$lib/types.js';

	type Props = {
		/** The images to page through. */
		media: PreviewableMedia[];
		/** Which image shows first, by position in `media`. */
		start?: number;
		caption?: string;
		show?: boolean;
		onclose: () => void;
	};
	const { media = [], start = 0, caption, show = false, onclose }: Props = $props();

	let dialog = $state<HTMLDialogElement>();
	let index = $state(0);
	const current = $derived(media[index]);
	const many = $derived(media.length > 1);

	$effect(() => {
		if (show) {
			index = Math.min(Math.max(0, start), Math.max(0, media.length - 1));
			if (!dialog?.open) dialog?.showModal();
		} else {
			dialog?.close();
		}
	});
	// Escape closes a native <dialog> without going through `show`: report it so the parent's state matches.
	const onClose = () => {
		if (show) onclose();
	};

	// A click on the dialog itself, not its box, is a click on the backdrop around the box.
	// (No <form method="dialog"> backdrop: the editor sits inside the user's form.)
	const onBackdrop = (e: MouseEvent) => {
		if (e.target === dialog) onclose();
	};
	const go = (step: number) => {
		if (!media.length) return;
		index = (index + step + media.length) % media.length;
	};
	const onKeyDown = (e: KeyboardEvent) => {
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

<dialog
	bind:this={dialog}
	class="modal"
	onclose={onClose}
	onkeydown={onKeyDown}
	onclick={onBackdrop}
	aria-label={caption || 'Images'}
>
	<section
		class="modal-box bg-base-100 drop-shadow-lg p-0 w-11/12 max-w-5xl flex flex-col max-h-[90vh]"
		transition:fade
	>
		<header
			class="bg-base-100 text-base-content m-0 p-3 flex items-center gap-4 border-b border-b-base-300 rounded-t-box"
		>
			<h1 class="text-lg font-semibold flex-1 ps-2 truncate">
				{caption || 'Images'}
			</h1>
			{#if many}
				<span class="text-sm text-base-content/60" aria-live="polite">
					{index + 1} of {media.length}
				</span>
			{/if}
			<button
				type="button"
				class="btn btn-sm btn-circle btn-ghost text-base-content/30 hover:text-base-content"
				onclick={onclose}
				aria-label="Close gallery"
			>
				<Cancel class="w-4 h-4" />
			</button>
		</header>

		<div class="relative flex-1 min-h-0 flex items-center justify-center bg-base-200 p-4">
			{#if current}
				<img
					src={current.url}
					alt={current.fileName ?? `Image ${index + 1} of ${media.length}`}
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
			<ul class="flex gap-2 overflow-x-auto p-3 border-t border-base-300" aria-label="All images">
				{#each media as item, i (item.url)}
					<li class="shrink-0" use:followCurrent={i === index}>
						<button
							type="button"
							class={[
								'block size-16 rounded-box overflow-hidden ring-offset-2 ring-offset-base-100',
								i === index ? 'ring-2 ring-primary' : 'opacity-60 hover:opacity-100'
							]}
							onclick={() => (index = i)}
							aria-label={`Show image ${i + 1} of ${media.length}`}
							aria-current={i === index}
						>
							<img src={item.url} alt="" class="size-full object-cover" />
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</dialog>
