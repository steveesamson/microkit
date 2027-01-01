<script lang="ts">
	import { fade } from 'svelte/transition';
	import QuestionMark from '$lib/icons/question-mark.svelte';
	import Cancel from '$lib/icons/cancel-circled.svelte';
	import CheckmarkCircled from '$lib/icons/checkmark-circled.svelte';

	const {
		title = 'Prompt title',
		yesLabel = 'Proceed',
		noLabel = 'Cancel',
		show = false,
		onyes,
		onno,
		children
	} = $props();

	const id = $props.id();
	let dialog = $state<HTMLDialogElement>();
	$effect(() => {
		if (show) {
			if (!dialog?.open) dialog?.showModal();
		} else {
			dialog?.close();
		}
	});
	// Escape closes a native <dialog> without going through `show`: treat it as "no"
	// so the parent's state matches and the prompt can open again.
	const onClose = () => {
		if (show) onno?.();
	};
</script>

<dialog
	bind:this={dialog}
	class="modal"
	aria-labelledby={`${id}-title`}
	aria-describedby={`${id}-text`}
	onclose={onClose}
>
	<!-- Only in: fading out, even while closed, would keep the page this is on until it ends. -->
	<section class="modal-box bg-base-100 drop-shadow-lg p-0 overflow-visible max-inline-85" in:fade>
		<QuestionMark
			class="bg-orange-300 text-white w-17.5 h-17.5 rounded-full mt-[-7%] mx-auto mb-2 p-2"
		/>
		<div class="content px-8 pb-4">
			<header class="py-2"><h1 class="font-bold text-sm" id={`${id}-title`}>{title}</h1></header>
			<p class="text-base-content/70 text-sm" id={`${id}-text`}>
				{@render children()}
			</p>
		</div>
		<div class="controls flex gap-4 p-4 justify-center items-center border-t border-base-300 my-4">
			<button type="button" class="btn btn-soft" onclick={onno}>
				<Cancel class="w-[1em] h-1[em]" />
				<span>
					{noLabel}
				</span>
			</button>
			<button type="button" class="btn btn-primary" onclick={onyes}>
				<CheckmarkCircled class="w-[1em] h-1[em]" />
				<span>
					{yesLabel}
				</span>
			</button>
		</div>
	</section>
</dialog>
<!-- <style>
	.toast {
		position: relative;
		text-align: center;
		padding: 0;
		border-width: 1px;
		border-style: solid;
		border-radius: 0.5rem;
		box-shadow: var(--shadow-3);
		max-width: 300px;
		border-color: var(--gray-5);
		background-color: var(--gray-0);
		color: var(--gray-8);
		.osDark(@bg:var(--gray-8), @b:var(--gray-7), @text:var(--gray-5));
	}

	.content {
		border: none;
		position: relative;
		margin: 0;
		padding: 0 1.2rem 0.75rem;
	}
	header {
		padding: 0;
		margin: 0;
		margin-bottom: 0.5rem;
		width: 100%;
		text-align: center;
		font-weight: 600;
		color: var(--gray-9);
		.osDark(@text:var(--gray-3));
	}
	p {
		margin: 0;
		padding: 0;
		text-align: center;
		line-height: 1.7;
		font-size: 14px;
	}
	.controls {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 1rem;
		gap: 0.85rem;
		border-radius: 0 0 0.5rem 0.5rem;
		border-top: 1px solid var(--gray-3);
		.osDark(@bt:var(--gray-7));
		& button {
			padding: 0.5rem 0.75rem;
			font-size: 14px;
			border-radius: 4px;
			font-weight: var(--font-weight-5);
		}
	}

	.toast :global(.componentIcon) {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 70px;
		height: 70px;
		margin: -12% auto 0.5rem;
		color: #fff;
		border-radius: 50%;
		background-color: #da961a;
	}
</style> -->
