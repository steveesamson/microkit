<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<!-- <circle serif:id="shape 19" cx={size / 2} cy={size / 2} r={size / 2} /> -->
<IconWraper {size} {...rest}>
	<circle cx={size / 2} cy={size / 2} r={size / 2} />
</IconWraper>
