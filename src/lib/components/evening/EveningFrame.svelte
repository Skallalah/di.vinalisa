<script lang="ts">
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { universes } from '#lib/design/universes.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import Icon from '../Icon.svelte';
	import LivingGradient from '../LivingGradient.svelte';
	import PageMood from '../PageMood.svelte';
	import { link } from '#lib/paths.ts';

	/**
	 * Le décor commun aux écrans d'une soirée : le dégradé du logo, comme « Noter un vin ».
	 * `isDark` : la salle s'éteint, pour la révélation et le bilan. `isBare` : sans lumière au plafond.
	 */
	let { title, isDark = false, isBare = false, children }: { title: string; isDark?: boolean; isBare?: boolean; children: Snippet } = $props();

	let sheet = $state<BottomSheet>();

	async function leave() {
		await goto(link('/actus'));
		eveningState.leave();
	}
</script>

<svelte:head><title>{title} | Di.Vinalisa</title></svelte:head>

{#if isDark}{@render room()}{:else}<PageMood universe="tasting">{@render room()}</PageMood>{/if}

{#snippet room()}
<div class={['room', { dark: isDark }]}>
	{#if isDark && !isBare}<div class="light"><LivingGradient palette={universes.gazette.palette} /></div>{/if}
	{#if eveningState.current}
		<button class="close" aria-label="Quitter l’écran de la soirée" onclick={() => sheet?.open()}><Icon name="close" /></button>
	{:else}
		<a class="close" href={link('/actus')} aria-label="Fermer"><Icon name="close" /></a>
	{/if}
	<div class="content">
		{@render children()}
		{#if !eveningState.isKept}
			<p class="warning" role="alert">Ce téléphone manque de place : garde l’app ouverte jusqu’à la fin de la soirée.</p>
		{/if}
	</div>
</div>
{/snippet}
<BottomSheet bind:this={sheet} title="Quitter la soirée ?">
	<div class="leaving">
		<a href={link('/actus')}>Faire une pause, je reviens</a>
		<button onclick={leave}>Quitter définitivement</button>
	</div>
</BottomSheet>

<style>
	:global(html:has(.room)) {
		/* Au clavier, le champ visé ne se cache pas sous le bouton collé en bas. */
		scroll-padding-bottom: 220px;
	}
	:global(html:has(.room.dark)) {
		background: #000;
	}
	.room {
		/* Les plaques et le geste secondaire, posés sur la lumière du logo. */
		--plate: rgb(255 255 255 / 0.62);
		--plate-on: var(--color-wine);
		--on-plate: #fff;
		--quiet: rgb(101 27 27 / 0.14);
		--on-quiet: var(--color-wine);
		--off: #d9c3b9;
		--on-off: #5e4a43;
		--mark: var(--color-wine);
		--shade: rgb(101 27 27 / 0.35);
		--halo: drop-shadow(0 10px 14px rgb(60 20 15 / 0.35));
		position: relative;
		display: grid;
		min-height: calc(100svh - var(--tab-bar-height));
		overflow: clip;
	}
	.dark {
		--title: #fff;
		--accent: #fff;
		--on-accent: var(--color-wine);
		--solid: #000;
		--color-paper: #000;
		--color-ink: #fff;
		--text-soft: #d6d6d6;
		--quiet: #4a1716;
		--on-quiet: #fff;
		--off: #2a1513;
		--on-off: #cbb4ab;
		--mark: #f3cf85;
		--shade: #000;
		--halo: initial;
		background: #000;
		color: #fff;
	}
	/* La lumière tombe du plafond et s'éteint vers le bas. */
	.light {
		position: absolute;
		inset: 0 0 auto;
		height: min(100%, 100svh);
		mask-image: linear-gradient(#000 5%, rgb(0 0 0 / 0.55) 45%, transparent 92%);
	}
	.content {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.close {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 14px;
		z-index: 4;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--veil);
	}
	.dark .close {
		background: rgb(0 0 0 / 0.45);
	}
	.warning {
		padding: 0 var(--gutter) 24px;
		font-weight: 700;
	}
	.leaving {
		display: grid;
		gap: 10px;
		padding: 6px var(--gutter) 30px;
	}
	.leaving > * {
		display: grid;
		place-items: center;
		min-height: 54px;
		border-radius: 27px;
		font-weight: 700;
	}
	.leaving a {
		background: var(--color-wine);
		color: #fff;
	}
</style>
