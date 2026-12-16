<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M19 24H5a2 2 0 0 1-2-2V6h18v16a2 2 0 0 1-2 2m3-19H2V3h6V1.5C8 .673 8.673 0 9.5 0h5c.825 0 1.5.671 1.5 1.5V3h6v2zM10 3h4V2h-4v1z"
	/>
</IconWraper>
