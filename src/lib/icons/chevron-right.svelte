<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M5 3l3.057-3L20 12 8.057 24 5 21l9-9z" />
</IconWraper>
