<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M0 1.5h24v3h-24zM9 6h15v3h-15zM9 10.5h15v3h-15zM9 15h15v3h-15zM0 19.5h24v3h-24zM0 16.5v-9l6 4.5z"
	/>
</IconWraper>
