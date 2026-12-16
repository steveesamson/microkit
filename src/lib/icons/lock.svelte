<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<path
		d="M17 9.761V5A5 5 0 107 5v4.761A7.98 7.98 0 004 16a8 8 0 0016 0 7.98 7.98 0 00-3-6.239zM9 5c0-1.654 1.346-3 3-3s3
      1.346 3 3v3.587a7.96 7.96 0 00-6 0V5zm3 17c-3.309 0-6-2.691-6-6s2.691-6 6-6 6 2.691 6 6-2.691 6-6 6zm2-7c0
      .738-.404 1.376-1 1.723V19h-2v-2.277A1.99 1.99 0 0110 15a2 2 0 014 0z"
	/>
</IconWraper>
