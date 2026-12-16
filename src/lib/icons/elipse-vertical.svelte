<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M12 18a3 3 0 110 6 3 3 0 010-6zm0-9a3 3 0 110 6 3 3 0 010-6zm0-9a3 3 0 110 6 3 3 0 010-6z"
	/>
</IconWraper>
