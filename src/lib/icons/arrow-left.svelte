<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M.75 12L12 23.25V16.5h12v-9H12V.75z" />
</IconWraper>
