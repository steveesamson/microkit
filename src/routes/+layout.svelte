<script lang="ts">
	import './layout.css';
	import pkg from '../../package.json' with { type: 'json' };
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { latest, versions } from '../doc-versions/index.js';

	const { children } = $props();

	const links = [
		{ href: resolve('/[[version]]', {}), route: '/[[version]]', label: 'Docs' },
		{ href: resolve('/kit'), route: '/kit', label: 'Demo' }
	] as const;
	const coreDocs = 'https://steveesamson.github.io/microform';
	// Route id of the current page, kept in sync as you navigate; marks the active nav link.
	const path = $derived(page.route.id);
	// The docs version on screen: the URL's, or the newest at `/` and on other pages.
	const version = $derived(page.params.version ?? latest);
	const onDocs = $derived(page.route.id === '/[[version]]');

	const showVersion = (event: Event & { currentTarget: HTMLSelectElement }) => {
		const next = event.currentTarget.value;
		goto(
			next === latest ? resolve('/[[version]]', {}) : resolve('/[[version]]', { version: next })
		);
	};
</script>

<header class="sticky top-0 z-30 border-b border-base-300 bg-base-100/90 backdrop-blur">
	<nav class="navbar mx-auto max-w-7xl gap-2 px-4">
		<a
			href={resolve('/[[version]]', {})}
			class="flex flex-1 items-baseline gap-2"
			aria-label="microkit home"
		>
			<span class="text-2xl font-bold tracking-tight"
				>µ<span class="font-normal text-base-content/60">kit</span></span
			>
		</a>
		<label class="flex items-center gap-1 text-sm">
			<span class="sr-only">Docs version</span>
			<select class="select w-auto select-sm" value={version} onchange={showVersion}>
				{#each versions as v (v)}
					<option value={v}>{v}{v === latest ? ' (latest)' : ''}</option>
				{/each}
			</select>
		</label>
		<ul class="menu menu-horizontal gap-1 p-0">
			{#each links as link (link.href)}
				<li>
					<a
						href={link.href}
						class={[path === link.route && 'menu-active']}
						aria-current={path === link.route ? 'page' : undefined}
					>
						{link.label}
					</a>
				</li>
			{/each}
			<li><a href={coreDocs}>microform docs</a></li>
		</ul>
	</nav>
</header>

<!-- The docs page lays out its own contents sidebar and article; other pages are one column. -->
<main class={['mx-auto px-4 py-10', onDocs ? 'max-w-7xl' : 'max-w-4xl']}>
	{#if onDocs}
		{@render children()}
	{:else}
		<!-- Typography for the markdown pages; live examples opt out with `not-prose`. -->
		<article class="prose max-w-none prose-headings:scroll-mt-20 prose-pre:rounded-box">
			{@render children()}
		</article>
	{/if}
</main>

<footer class="footer footer-center border-t border-base-300 p-6 text-sm text-base-content/60">
	<p>
		microkit v{pkg.version} ·
		<a class="link" href="https://github.com/steveesamson/microkit">GitHub</a>
	</p>
</footer>
