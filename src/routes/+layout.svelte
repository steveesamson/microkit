<script lang="ts">
	import './layout.css';
	import pkg from '../../package.json' with { type: 'json' };
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const { children } = $props();

	const links = [
		{ href: '/', label: 'Docs' },
		{ href: '/kit', label: 'Demo' }
	] as const;
	const coreDocs = 'https://steveesamson.github.io/microform';
	// Route id of the current page, kept in sync as you navigate; marks the active nav link.
	const path = $derived(page.route.id);
</script>

<header class="sticky top-0 z-30 border-b border-base-300 bg-base-100/90 backdrop-blur">
	<nav class="navbar mx-auto max-w-4xl gap-2 px-4">
		<a href={resolve('/')} class="flex flex-1 items-baseline gap-2" aria-label="microkit home">
			<span class="text-2xl font-bold tracking-tight"
				>µ<span class="font-normal text-base-content/60">kit</span></span
			>
			<span class="badge badge-ghost badge-sm">v{pkg.version}</span>
		</a>
		<ul class="menu menu-horizontal gap-1 p-0">
			{#each links as link (link.href)}
				<li>
					<a
						href={resolve(link.href)}
						class={[path === link.href && 'menu-active']}
						aria-current={path === link.href ? 'page' : undefined}
					>
						{link.label}
					</a>
				</li>
			{/each}
			<li><a href={coreDocs}>microform docs</a></li>
		</ul>
	</nav>
</header>

<main class="mx-auto max-w-4xl px-4 py-10">
	<!-- Typography for the markdown pages; live examples opt out with `not-prose`. -->
	<article class="prose max-w-none prose-headings:scroll-mt-20 prose-pre:rounded-box">
		{@render children()}
	</article>
</main>

<footer class="footer footer-center border-t border-base-300 p-6 text-sm text-base-content/60">
	<p>
		microkit v{pkg.version} ·
		<a class="link" href="https://github.com/steveesamson/microkit">GitHub</a>
	</p>
</footer>
