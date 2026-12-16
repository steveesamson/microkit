<script lang="ts">
	import { fade } from 'svelte/transition';
	import Cancel from '$lib/icons/cancel.svelte';
	import type { Snippet } from 'svelte';
	// import Backdrop from './backdrop.svelte';

	type Props = {
		title: string;
		show?: boolean;
		children: Snippet;
		onclose: () => void;
	};
	const { title = '', show = false, onclose, children }: Props = $props();
	let wh = $state<number>(0);
	let dh = $state<number>(0);
	let dialog = $state<HTMLDialogElement>();
	$effect(() => {
		if (show) {
			if (!dialog?.open) dialog?.showModal();
		} else {
			dialog?.close();
		}
	});
	// Escape closes a native <dialog> without going through `show`: report it so the parent's state matches.
	const onClose = () => {
		if (show) onclose();
	};
</script>

<svelte:window bind:innerHeight={wh} />
<dialog bind:this={dialog} class="modal" onclose={onClose}>
	<section
		class="modal-box bg-base-100 drop-shadow-lg p-0 overflow-visible"
		bind:offsetHeight={dh}
		transition:fade
	>
		<header
			class="bg-base-100 text-base-content m-0 p-3 flex gap-4 border-b border-b-base-300 rounded-t-box"
		>
			<h1 class="text-lg font-semibold flex-1 ps-2">{title}</h1>
			<button
				type="button"
				class="btn btn-sm btn-circle btn-ghost text-base-content/30 hover:text-base-content"
				onclick={onclose}
				aria-label="Close dialog"
			>
				<Cancel class="w-4 h-4" />
			</button>
		</header>
		<article class="dialog-content px-8 pb-4">
			{@render children()}
		</article>
	</section>
</dialog>
