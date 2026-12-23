<script lang="ts">
	import { onMount } from 'svelte';
	import _uid from '../../utils/uid.js';
	import uForm from '@steveesamson/microform';
	import type { Params } from '@steveesamson/microform';
	import type { FormSubmitData } from '$lib/types.js';
	import Plus from '$lib/icons/plus-circled.svelte';
	import Keys from '$lib/utils/keys.js';
	import { Caret } from '$lib/utils/caret.js';
	import RichSelect from '$lib/form/select.svelte';
	import Textarea from '$lib/form/textarea.svelte';
	import FormButtons from '$lib/form/form-buttons.svelte';

	type Props = {
		defaultValues?: Params;
		onsubmit: (data: Params) => void;
		oncancel: () => void;
	};
	let { defaultValues = { body: '' }, onsubmit, oncancel }: Props = $props();

	let tarea = $state<HTMLTextAreaElement | undefined>();

	let { values, errors, form, sanity, submit } = $derived(
		uForm({
			data: defaultValues
		})
	);

	const languages = [
		{ name: 'JavaScript', value: 'javascript' },
		{ name: 'TypeScript', value: 'typescript' },
		{ name: 'Python', value: 'python' },
		{ name: 'C++', value: 'cpp' },
		{ name: 'C', value: 'c' },
		{ name: 'C#', value: 'csharp' },
		{ name: 'HTML', value: 'html' },
		{ name: 'XML', value: 'xml' },
		{ name: 'Java', value: 'java' },
		{ name: 'Ruby', value: 'ruby' },
		{ name: 'CSS', value: 'css' },
		{ name: 'LESS', value: 'less' },
		{ name: 'SCSS', value: 'scss' },
		{ name: 'Nginx', value: 'nginx' },
		{ name: 'Apache', value: 'apache' },
		{ name: 'SQL', value: 'sql' },
		{ name: 'PHP', value: 'php' },
		{ name: 'JSON', value: 'json' },
		{ name: 'GO-Lang', value: 'go' },
		{ name: 'Swift', value: 'swift' },
		{ name: 'Rust', value: 'rust' },
		{ name: 'Makefile', value: 'makefile' },
		{ name: 'CoffeeScript', value: 'coffeescript' },
		{ name: 'Bash', value: 'bash' },
		{ name: 'Ini', value: 'ini' },
		{ name: 'Handlebars', value: 'handlebars' },
		{ name: 'Prolog', value: 'prolog' },
		{ name: 'Elm', value: 'elm' }
	];
	// const languages =
	languages.sort((a, b) => (a.value < b.value ? -1 : a.value > b.value ? 1 : 0));

	const save = ({ data }: FormSubmitData) => {
		onsubmit({ ...data, id: defaultValues.id ? defaultValues.id : _uid() });
	};
	const onKeyDown = function (event: KeyboardEvent) {
		const textarea = event.target as HTMLTextAreaElement;
		const caret = new Caret(textarea);
		//support tab on textarea
		if (Keys.isTab(event)) {
			//tab was pressed
			event.preventDefault();
			let newCaretPosition = caret.getPos() + '    '.length;
			textarea.value =
				textarea.value.substring(0, caret.getPos()) +
				'    ' +
				textarea.value.substring(caret.getPos(), textarea.value.length);
			caret.setPos(newCaretPosition);
			textarea.focus();
		}
		if (Keys.isBackspace(event)) {
			//backspace
			if (textarea.value.substring(caret.getPos() - 4, caret.getPos()) == '    ') {
				//it's a tab space
				let newCaretPosition;
				newCaretPosition = caret.getPos() - 3;
				textarea.value =
					textarea.value.substring(0, caret.getPos() - 3) +
					textarea.value.substring(caret.getPos(), textarea.value.length);
				caret.setPos(newCaretPosition);
			}
		}
		if (Keys.isArrowLeft(event)) {
			//left arrow
			let newCaretPosition;
			if (textarea.value.substring(caret.getPos() - 4, caret.getPos()) == '    ') {
				//it's a tab space
				newCaretPosition = caret.getPos() - 3;
				caret.setPos(newCaretPosition);
			}
		}
		if (Keys.isArrowRight(event)) {
			//right arrow
			let newCaretPosition;
			if (textarea.value.substring(caret.getPos() + 4, caret.getPos()) == '    ') {
				//it's a tab space
				newCaretPosition = caret.getPos() + 3;
				caret.setPos(newCaretPosition);
			}
		}
	};
	onMount(() => {
		if (tarea) {
			tarea.addEventListener('keydown', onKeyDown, false);
			return () => tarea?.removeEventListener('keydown', onKeyDown, false);
		}
	});
</script>

<form {@attach submit(save)}>
	<RichSelect
		name="language"
		label="Language"
		placeholder="Select language"
		items={[...languages]}
		labelKey="name"
		valueKey="value"
		validations={['required']}
		bind:errors
		bind:values
		{form}
	/>

	<Textarea
		name="body"
		placeholder="Your code..."
		validations={['required']}
		rows={10}
		onkeydown={onKeyDown}
		bind:errors
		bind:values
		{form}
	/>
	<FormButtons busy={false} Icon={Plus} ok={sanity.ok} label="Insert" {oncancel} />
</form>
