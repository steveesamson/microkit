<script lang="ts">
	import { type Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		children: Snippet;
		class?: ClassValue;
	};

	const { children, class: className = '' }: Props = $props();
</script>

<section
	class={['scrollable-wrapper w-full flex flex-col p-0 m-0 justify-start items-center', className]}
>
	{@render children()}
</section>

<style>
	.scrollable-wrapper {
		height: calc(100% - 1px);
	}
</style>
