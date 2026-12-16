<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M6 11v-4l-6 5 6 5v-4h12v4l6-5-6-5v4z" />
</IconWraper>
