<script lang="ts">
	import { page } from '$app/state';
	import AddSheet from './AddSheet.svelte';
	import Icon, { type IconName } from './Icon.svelte';

	const tabs: { label: string; path: string; icon: IconName }[] = [
		{ label: 'Profil', path: '/profil', icon: 'profile' },
		{ label: 'Ressources', path: '/ressources', icon: 'resources' },
		{ label: 'Régions', path: '/regions', icon: 'regions' },
		{ label: 'Collection', path: '/collection', icon: 'collection' }
	];

	let sheet: AddSheet;

	const isActive = (path: string) =>
		page.url.pathname === path || page.url.pathname.startsWith(`${path}/`);
</script>

{#snippet tab({ label, path, icon }: (typeof tabs)[number])}
	<a href={path} aria-current={isActive(path) ? 'page' : undefined}>
		<Icon name={icon} />
		<span>{label}</span>
	</a>
{/snippet}

<nav aria-label="Navigation principale">
	{@render tab(tabs[0])}
	{@render tab(tabs[1])}
	<button class="add" aria-label="Ajouter" onclick={() => sheet.open()}>
		<Icon name="plus" size={28} />
	</button>
	{@render tab(tabs[2])}
	{@render tab(tabs[3])}
</nav>

<AddSheet bind:this={sheet} />

<style>
	nav {
		position: fixed;
		inset: auto 0 0;
		z-index: 10;
		width: min(100%, var(--page-width));
		height: var(--tab-bar-height);
		margin-inline: auto;
		padding: 0 6px env(safe-area-inset-bottom);
		display: grid;
		grid-template-columns: 1fr 1fr 76px 1fr 1fr;
		align-items: center;
		background: var(--color-ink);
		color: #cfc8c3;
		view-transition-name: tab-bar;
	}
	a {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 3px;
		height: 60px;
		font-size: 12px;
		font-weight: 600;
		transition: color var(--motion-fast);
	}
	a[aria-current] {
		color: #fff;
	}
	a :global(svg) {
		transition: transform var(--motion-base) var(--motion-spring);
	}
	a[aria-current] :global(svg) {
		transform: translateY(-2px) scale(1.12);
		stroke-width: 1.9;
	}
	.add {
		justify-self: center;
		display: grid;
		place-items: center;
		width: 60px;
		height: 60px;
		margin-top: -26px;
		border-radius: 50%;
		color: #fff;
		background:
			radial-gradient(70% 70% at 80% 15%, var(--color-terracotta), transparent),
			radial-gradient(60% 60% at 15% 90%, var(--color-brown), transparent), var(--color-wine);
		box-shadow: 0 0 0 5px var(--color-ink);
		transition: transform var(--motion-base) var(--motion-spring);
	}
	.add:active {
		transform: scale(0.9);
	}
</style>
