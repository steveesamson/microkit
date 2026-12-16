<!-- A ukit() field rendered outside its <Form>, which microkit must refuse. -->
<script lang="ts">
	import ukit from '$lib/index.js';
	const { Input } = ukit({ data: { name: '' } });
</script>

<Input name="name" />
