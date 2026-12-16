<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M15.439 17.561L10.5 12.622V6.001h3v5.379l4.061 4.061zM12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373
      12-12S18.627 0 12 0zm0 21c-4.971 0-9-4.029-9-9s4.029-9 9-9 9 4.029 9 9-4.029 9-9 9z"
	/>
</IconWraper>
