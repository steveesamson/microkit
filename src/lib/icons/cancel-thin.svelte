<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M12 10.303l-8.485-8.485-1.697 1.697 8.485 8.485-8.485 8.485 1.697 1.697 8.485-8.485 8.485 8.485 1.697-1.697-8.485-8.485 8.485-8.485-1.697-1.697-8.485 8.485z"
	/>
</IconWraper>
