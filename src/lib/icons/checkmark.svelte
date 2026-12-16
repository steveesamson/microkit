<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M20.285 2L9 13.567 3.714 8.556 0 12.272 9 21 24 5.715z" />
</IconWraper>
