<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M13.5 2C7.871 2 3.288 6.436 3.025 12H0l4.537 5.917L9 12H6.025c.26-3.902 3.508-7 7.475-7 4.136 0 7.5 3.364 7.5 7.5S17.636 20 13.5 20a7.483 7.483 0 0 1-5.876-2.854l-1.847 2.449A10.46 10.46 0 0 0 13.5 23C19.298 23 24 18.298 24 12.5S19.298 2 13.5 2z"
	/>
</IconWraper>
