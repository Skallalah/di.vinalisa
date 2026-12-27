<script lang="ts">
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { universes } from '#lib/design/universes.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import Icon from '../Icon.svelte';
	import LivingGradient from '../LivingGradient.svelte';
	import { link } from '#lib/paths.ts';

	/** La salle dans le noir : le décor commun aux écrans d'une soirée. */
	let { title, isBare = false, children }: { title: string; isBare?: boolean; children: Snippet } = $props();

	let sheet = $state<BottomSheet>();

	async function leave() {
		await goto(link('/actus'));
		eveningState.leave();
	}
</script>

<svelte:head><title>{title} | Di.Vinalisa</title></svelte:head>

<div class="room">
	{#if !isBare}<div class="light"><LivingGradient palette={universes.gazette.palette} /></div>{/if}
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
<BottomSheet bind:this={sheet} title="Quitter la soirée ?">
	<div class="leaving">
		<a href={link('/actus')}>Faire une pause, je reviens</a>
		<button onclick={leave}>Quitter définitivement</button>
	</div>
</BottomSheet>

<style>
	:global(html:has(.room)) {
		background: #000;
		/* Au clavier, le champ visé ne se cache pas sous le bouton collé en bas. */
		scroll-padding-bottom: 220px;
	}
	.room {
		--title: #fff;
		--color-paper: #000;
		--color-ink: #fff;
		--text-soft: #d6d6d6;
		--gold: #f3cf85;
		position: relative;
		display: grid;
		min-height: calc(100svh - var(--tab-bar-height));
		background: #000;
		color: #fff;
		overflow: clip;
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
		background: rgb(0 0 0 / 0.45);
		color: #fff;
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
