<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M24 12.148l-1.361 1.465L12 3.73 1.361 13.598 0 12.133 12 1l12 11.148zm-4 1.749L18 24H6L4 13.897l8-7.444 8 7.444zM13 20a1 1 0 10-2 0 1 1 0 002 0zm1-5a2 2 0 10-4 0 2 2 0 004 0z"
	/>
</IconWraper>
