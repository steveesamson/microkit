<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M5 8.5a1.5 1.5 0 113.001.001A1.5 1.5 0 015 8.5zm9 .5l-2.519 4L9 11.04 5 17h14l-5-8zm8-4v14H2V5h20zm2-2H0v18h24V3z"
	/>
</IconWraper>
