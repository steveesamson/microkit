<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M12 2c5.514 0 10 4.486 10 10s-4.486 10-10 10S2 17.514 2 12 6.486 2 12 2zm0-2C5.373 0 0 5.373 0 12s5.373 12 12
      12 12-5.373 12-12S18.627 0 12 0zM8.006 12.964l3.106 3.105L7 17l1.006-4.036zM18 9.2l-5.84 5.921-3.202-3.202L14.799
      6 18 9.2z"
	/>
</IconWraper>
