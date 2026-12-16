<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		size?: number;
		children: Snippet;
		class?: ClassValue;
		viewBox?: `${number} ${number} ${number} ${number}`;
	};
	const { children, class: className = '', viewBox = '0 0 24 24', ...rest }: Props = $props();
</script>

<!-- <em aria-hidden="true" class={['icon', className]}> -->
<svg
	aria-hidden="true"
	class={['icon', className]}
	{...rest}
	fill="currentColor"
	xmlns="http://www.w3.org/2000/svg"
	{viewBox}
>
	{@render children()}
</svg>
<!-- </em> -->
