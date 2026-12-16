<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M10.041 17l-4.5-4.319 1.395-1.435 3.08 2.937L17.037 7l1.422 1.409L10.041 17zM5 2C3.346 2 2 3.346 2 5v14c0 1.654
      1.346 3 3 3h14c1.654 0 3-1.346 3-3V5c0-1.654-1.346-3-3-3H5zm19 3v14a5 5 0 01-5 5H5a5 5 0 01-5-5V5a5 5 0 015-5h14a5
      5 0 015 5z"
	/>
</IconWraper>
