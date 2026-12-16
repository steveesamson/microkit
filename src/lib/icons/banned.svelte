<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm9 12a8.95 8.95 0 01-1.672 5.207L6.793
      4.672A8.95 8.95 0 0112 3c4.962 0 9 4.038 9 9zM3 12a8.95 8.95 0 011.672-5.207l12.534 12.534A8.938 8.938 0 0112
      21c-4.962 0-9-4.038-9-9z"
	/>
</IconWraper>
