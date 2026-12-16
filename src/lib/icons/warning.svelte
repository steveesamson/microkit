<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M12 1L0 23h24L12 1zm-1 8h2v7h-2V9zm1 11.25a1.25 1.25 0 110-2.5 1.25 1.25 0 010 2.5z" />
</IconWraper>
