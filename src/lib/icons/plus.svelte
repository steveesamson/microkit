<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M24 9h-9V0H9v9H0v6h9v9h6v-9h9z" />
</IconWraper>
