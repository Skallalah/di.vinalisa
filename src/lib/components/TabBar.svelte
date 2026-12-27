<script lang="ts">
	import { page } from '$app/state';
	import AddSheet from './AddSheet.svelte';
	import Icon, { type IconName } from './Icon.svelte';
	import { colors } from '#lib/design/tokens.ts';
	import { logoPalette } from '#lib/design/universes.ts';
	import LivingGradient from './LivingGradient.svelte';
	import { link, pathIn } from '#lib/paths.ts';

	/** `color` : celle de la page, que l'onglet ouvert porte aussi. */
	const tabs: { label: string; path: string; icon: IconName; color: string }[] = [
		{ label: 'Mes actus', path: '/actus', icon: 'news', color: colors.wine },
		{ label: 'Ressources', path: '/ressources', icon: 'resources', color: colors.ink },
		{ label: 'Régions', path: '/regions', icon: 'regions', color: colors.terracotta },
		{ label: 'Collection', path: '/collection', icon: 'collection', color: colors.brown }
	];

	let sheet: AddSheet;

	const isActive = (path: string) =>
		pathIn(page.url) === path || pathIn(page.url).startsWith(`${path}/`);
</script>

{#snippet tab({ label, path, icon, color }: (typeof tabs)[number])}
	<a href={link(path)} style:--tab={color} aria-current={isActive(path) ? 'page' : undefined}>
		<i><Icon name={icon} /></i>
		<span>{label}</span>
	</a>
{/snippet}

<nav aria-label="Navigation principale">
	{@render tab(tabs[0])}
	{@render tab(tabs[1])}
	<button class="add" aria-label="Ajouter" onclick={() => sheet.open()}>
		<span><LivingGradient palette={logoPalette} /></span>
		<Icon name="plus" size={30} />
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
	/* L'onglet ouvert porte la couleur de sa page, sur un pan incliné. */
	i {
		position: relative;
		display: grid;
		place-items: center;
		width: 48px;
		height: 30px;
	}
	i::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 7px;
		background: var(--tab);
		box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.3);
		transform: skewX(-14deg) scaleX(0);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	a[aria-current] i::before {
		transform: skewX(-14deg);
	}
	i :global(svg) {
		position: relative;
	}
	.add {
		justify-self: center;
		display: grid;
		place-items: center;
		position: relative;
		width: 66px;
		height: 66px;
		margin-top: -30px;
		border-radius: 50%;
		color: #fff;
		box-shadow: 0 0 0 5px var(--color-ink);
		transition: transform var(--motion-base) var(--motion-spring);
	}
	/* Le logo vit dans le bouton. */
	.add span {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		overflow: clip;
	}
	.add span :global(i) {
		width: 96%;
		animation-duration: 5s;
	}
	.add :global(svg) {
		position: relative;
		filter: drop-shadow(0 1px 3px rgb(60 10 10 / 0.6));
	}
	.add:active {
		transform: scale(0.9);
	}
</style>
