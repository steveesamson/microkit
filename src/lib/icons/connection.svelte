<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M8 24l3-9h-9l14-15-3 9h9l-14 15z" />
</IconWraper>
