<script lang="ts">
	import type { Wine } from '#lib/domain/wine.ts';
	import NoData from './NoData.svelte';
	import WineShelf from './guide/WineShelf.svelte';

	/**
	 * Mes bouteilles, partout rangées de la même façon : les rouges, les blancs, les effervescents.
	 * `showsEmpty` : une rangée vide le dit, au lieu de disparaître.
	 */
	let { wines, showsEmpty = false }: { wines: readonly Wine[]; showsEmpty?: boolean } = $props();

	const kinds = [
		{ type: 'red', title: 'Rouges' },
		{ type: 'white', title: 'Blancs' },
		{ type: 'sparkling', title: 'Effervescents' }
	] as const;
	const shelves = $derived(kinds.map((kind) => ({ ...kind, own: wines.filter(({ type }) => type === kind.type) })).filter(({ own }) => showsEmpty || own.length));
</script>

{#each shelves as { type, title, own } (type)}
	<section>
		<h2>{title}</h2>
		{#if own.length}<WineShelf wines={own} label="Mes bouteilles, {title.toLowerCase()}" />{:else}<NoData text="Pas de bouteille" />{/if}
	</section>
{/each}

<style>
	section {
		display: grid;
		gap: 16px;
		min-width: 0;
		padding-block: 22px;
		border-bottom: 1px solid var(--rule);
	}
	section:first-of-type {
		padding-top: 0;
	}
	section:last-of-type {
		border: 0;
	}
	h2 {
		font: 400 30px/1.1 var(--font-display);
		letter-spacing: -0.035em;
	}
</style>
