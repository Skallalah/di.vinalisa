<script lang="ts">
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import Icon from '../Icon.svelte';

	/** La planche noire du carnet : le décor commun aux écrans d'une soirée. */
	let { title, children }: { title: string; children: Snippet } = $props();

	let sheet = $state<BottomSheet>();

	async function leave() {
		await goto('/actus');
		eveningState.leave();
	}
</script>

<svelte:head><title>{title} | Di.Vinalisa</title></svelte:head>

<div class="room black">
	{#if eveningState.current}
		<button class="close icon-button" aria-label="Quitter l’écran de la soirée" onclick={() => sheet?.open()}><Icon name="close" /></button>
	{:else}
		<a class="close icon-button" href="/actus" aria-label="Fermer"><Icon name="close" /></a>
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
		<a class="button" href="/actus">Faire une pause, je reviens</a>
		<button class="button quiet" onclick={leave}>Quitter définitivement</button>
	</div>
</BottomSheet>

<style>
	:global(html:has(.room)) {
		background: #000;
		/* Au clavier, le champ visé ne se cache pas sous le bouton collé en bas. */
		scroll-padding-bottom: 220px;
	}
	.room {
		--gold: #fff;
		position: relative;
		display: grid;
		min-height: calc(100svh - var(--tab-bar-height));
		overflow: clip;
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
		right: 10px;
		z-index: 4;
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
</style>
