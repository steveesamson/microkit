<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M23.25 12L12 .75V7.5H0v9h12v6.75z" />
</IconWraper>
