<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M22.8 20.022c0 0-2.67-11.678-13.2-11.678v-4.781l-8.4 7.888 8.4 8.028v-5.228c5.716-0.001 10.219 0.505 13.2 5.772z"
	/>
</IconWraper>
