<script lang="ts">
	import { formatGrapes, formatPrice, priceRangeNames } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import type { Sparkles } from '#lib/domain/recommendations.ts';
	import BudgetIcon from './BudgetIcon.svelte';
	import NoData from './NoData.svelte';
	import PriceIcon from './PriceIcon.svelte';

	/** L'étiquette du vin, toujours avec les mêmes lignes : ce qui manque se voit. */
	let { wine, sparkles, extra = [] }: { wine: Wine; /** Le dessin du budget, à côté du prix. */ sparkles?: Sparkles; extra?: [string, string | undefined][] } = $props();

	const facts = $derived(
		(
			[
				['Région', wine.region],
				[wine.designation && !wine.appellation ? 'Mention' : 'Appellation', wine.appellation ?? wine.designation],
				[wine.grapes.length > 1 ? 'Cépages' : 'Cépage', formatGrapes(wine.grapes)],
				['Millésime', wine.vintage?.toString()],
				['Domaine', wine.estate],
				['Vigneron', wine.winemaker],
				['Prix', wine.priceEuros === undefined ? wine.priceRange && priceRangeNames[wine.priceRange] : formatPrice(wine.priceEuros)],
				['À vérifier', wine.sourceNote],
				...extra
			] as const
		).filter(([label, value]) => value || label !== 'À vérifier')
	);
</script>

<dl>
	{#each facts as [label, value], index (label)}
		<div style:--index={index}>
			<dt>{label}</dt>
			<dd>{#if label === 'Prix' && sparkles !== undefined}<BudgetIcon {sparkles} size={46} />{:else if label === 'Prix' && wine.priceRange}<PriceIcon range={wine.priceRange} size={34} />{/if}{#if value}{value}{:else}<NoData />{/if}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		gap: var(--fact-gap, 14px);
		width: 100%;
	}
	dt {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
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
