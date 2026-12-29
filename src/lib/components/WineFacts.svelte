<script lang="ts">
	import { formatGrapes, formatPrice, priceRangeNames } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import type { Sparkles } from '#lib/domain/recommendations.ts';
	import BudgetIcon from './BudgetIcon.svelte';
	import RegionMiniMap from './library/RegionMiniMap.svelte';
	import NoData from './NoData.svelte';
	import PriceIcon from './PriceIcon.svelte';

	/** L'étiquette du vin, toujours avec les mêmes lignes : ce qui manque se voit, sauf en bref. */
	let { wine, sparkles, isBrief = false, extra = [] }: { wine: Wine; /** Seulement ce qu'on sait et que le titre ne dit pas déjà, avec la région sur le petit plan de la France, juste avant le prix. */ isBrief?: boolean; /** Le dessin du budget, à côté du prix. */ sparkles?: Sparkles; extra?: [string, string | undefined][] } = $props();

	const region = $derived(isBrief ? regionNames.find((name) => name === wine.region) : undefined);
	const facts = $derived(
		(
			[
				...(isBrief ? [] : [['Région', wine.region] as const]),
				[wine.designation && !wine.appellation ? 'Mention' : 'Appellation', wine.appellation ?? wine.designation],
				[wine.grapes.length > 1 ? 'Cépages' : 'Cépage', formatGrapes(wine.grapes)],
				['Millésime', wine.vintage?.toString()],
				['Domaine', wine.estate],
				['Vigneron', wine.winemaker],
				...(isBrief ? [['Région', wine.region] as const] : []),
				['Prix', wine.priceEuros === undefined ? wine.priceRange && priceRangeNames[wine.priceRange] : formatPrice(wine.priceEuros)],
				['À vérifier', wine.sourceNote],
				...extra
			] as const
		).filter(([label, value]) => (isBrief ? value && label !== 'À vérifier' && !(label === 'Appellation' && value === wine.title) : value || label !== 'À vérifier'))
	);
</script>

<dl>
	{#each facts as [label, value], index (label)}
		<div style:--index={index} class={{ pictured: isBrief && (label === 'Prix' || (label === 'Région' && region)) }}>
			<dt>{label}</dt>
			<dd>
				{#if label === 'Région' && region}<span class="map"><RegionMiniMap {region} /></span>{/if}
				{#if label === 'Prix' && sparkles !== undefined}<span class="budget"><BudgetIcon {sparkles} size={46} /></span>
				{:else if label === 'Prix' && wine.priceRange}<PriceIcon range={wine.priceRange} size={34} />{/if}
				{#if value}<span>{value}</span>{:else}<NoData />{/if}
			</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		--land: rgb(255 255 255 / 0.62);
		display: grid;
		gap: var(--fact-gap, 14px);
		width: 100%;
	}
	dt {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
	/* L'image à gauche, son mot et sa valeur à droite. */
	.pictured {
		display: grid;
		grid-template-columns: var(--fact-map, 82px) minmax(0, 1fr);
		column-gap: 12px;
	}
	.pictured dd {
		display: contents;
	}
	.pictured :is(dt, dd > span) {
		grid-column: 2;
	}
	.pictured dt {
		align-self: end;
	}
	.pictured :is(.map, .budget) {
		grid-area: 1 / 1 / 3;
		align-self: center;
		justify-self: center;
	}
	.map :global(svg) {
		width: var(--fact-map, 82px);
	}
	.budget :global(:is(svg, i)) {
		width: var(--fact-icon, 46px);
		height: var(--fact-icon, 46px);
	}
	dd:has(:global(svg, i)) {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	dd {
		font: 400 var(--fact-size, 25px)/1.08 var(--font-display);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
</style>
