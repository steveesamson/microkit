<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path d="M16 2v7h-2V4H2v16h12v-5h2v7H0V2h16zm2 9V7l6 5-6 5v-4H8v-2h10z" />
</IconWraper>
