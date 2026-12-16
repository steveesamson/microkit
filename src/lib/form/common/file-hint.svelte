<!--
	The hint under a file field: its size limit, with a bold label. What the field accepts shows in
	the drop area itself.
-->
<script lang="ts">
	type Props = {
		maxFileSizeInMB?: number;
	};

	let { maxFileSizeInMB }: Props = $props();
</script>

{#if maxFileSizeInMB}<span><strong>Max file size:</strong> {maxFileSizeInMB} MB.</span>{/if}
