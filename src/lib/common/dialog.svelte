<script lang="ts">
	import { fade } from 'svelte/transition';
	import Cancel from '$lib/icons/cancel.svelte';
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	// import Backdrop from './backdrop.svelte';

	type Props = {
		title: string;
		show?: boolean;
		children: Snippet;
		onclose: () => void;
		/** Extra classes for the dialog's box, e.g. to make it wider. */
		class?: ClassValue;
		/** Close on a click outside the box. Off by default: a half-filled form would be lost. */
		closeOnBackdrop?: boolean;
		/** Extra content in the header, before the close button. */
		headerExtra?: Snippet;
	};
	const {
		title = '',
		show = false,
		onclose,
		children,
		class: className,
		closeOnBackdrop = false,
		headerExtra
	}: Props = $props();
	const titleId = $props.id();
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
	// A click on the <dialog> itself, not its box, is a click on the backdrop around the box.
	const onBackdrop = (e: MouseEvent) => {
		if (closeOnBackdrop && e.target === dialog) onclose();
	};
</script>

<svelte:window bind:innerHeight={wh} />
<dialog
	bind:this={dialog}
	class="modal"
	aria-labelledby={titleId}
	onclose={onClose}
	onclick={onBackdrop}
>
	<!-- Only in: fading out, even while closed, would keep the page this is on until it ends. -->
	<!-- The box is never taller than the window, so it scrolls under its header: a tall form's buttons can be reached. -->
	<section
		class={['modal-box bg-base-100 drop-shadow-lg p-0 overflow-y-auto scroll-pt-20', className]}
		bind:offsetHeight={dh}
		in:fade
	>
		<header
			class="sticky top-0 z-10 bg-base-100 text-base-content m-0 p-3 flex items-center gap-4 border-b border-b-base-300 rounded-t-box"
		>
			<h1 id={titleId} class="text-lg font-semibold flex-1 min-w-0 ps-2 wrap-anywhere">{title}</h1>
			{@render headerExtra?.()}
			<button
				type="button"
				class="btn btn-sm btn-circle btn-ghost text-base-content/70 hover:text-base-content"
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
