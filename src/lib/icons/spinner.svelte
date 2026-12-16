<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {...rest} {size} viewBox="0 0 100 100">
	<circle fill="none" stroke="currentColor" stroke-width="9" cx="50" cy="50" r="40" opacity="0.5" />
	<circle fill="currentColor" stroke="currentColor" stroke-width="7" cx="13" cy="54" r="9">
		<animateTransform
			attributeName="transform"
			dur="2s"
			type="rotate"
			from="0 50 48"
			to="360 50 52"
			repeatCount="indefinite"
		/>
	</circle>
</IconWraper>
