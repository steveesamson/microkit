<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M9.484 15.696L8.773 15l-2.552 2.607-1.539-1.452-.698.709L6.234 19l3.25-3.304zm0-5L8.773 10l-2.552
      2.607-1.539-1.452-.698.709L6.234 14l3.25-3.304zm0-5L8.773 5 6.221 7.607 4.682 6.155l-.698.709L6.234
      9l3.25-3.304zM20 17h-8v1h8v-1zm0-5h-8v1h8v-1zm0-5h-8v1h8V7zm4-5H0v20h24V2zm-1 19H1V3h22v18z"
	/>
</IconWraper>
