<script>
	import IconWraper from './icon-wraper.svelte';
	const { size = 24, ...rest } = $props();
</script>

<IconWraper {size} {...rest}>
	<g clip-path="url(#clip0_313_10)">
		<path d="M1.5 22.5V0H0V24H24V22.5H1.5Z" />
		<path
			d="M7.5 16.5C7.5 17.328 6.828 18 6 18C5.172 18 4.5 17.328 4.5 16.5C4.5 15.672 5.172 15 6 15C6.828 15 7.5 15.672 7.5 16.5Z"
		/>
		<path
			d="M12 9C12 9.828 11.328 10.5 10.5 10.5C9.672 10.5 9 9.828 9 9C9 8.172 9.672 7.5 10.5 7.5C11.328 7.5 12 8.172 12 9Z"
		/>
		<path
			d="M21 7.5C21 8.328 20.328 9 19.5 9C18.672 9 18 8.328 18 7.5C18 6.672 18.672 6 19.5 6C20.328 6 21 6.672 21 7.5Z"
		/>
		<path
			d="M16.5 15C16.5 15.828 15.828 16.5 15 16.5C14.172 16.5 13.5 15.828 13.5 15C13.5 14.172 14.172 13.5 15 13.5C15.828 13.5 16.5 14.172 16.5 15Z"
		/>
	</g>
	<defs>
		<clipPath id="clip0_313_10">
			<rect width="24" height="24" fill="white" />
		</clipPath>
	</defs>
</IconWraper>
