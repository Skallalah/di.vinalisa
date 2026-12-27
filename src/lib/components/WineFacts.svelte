<script lang="ts">
	import { formatGrapes, formatPrice } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';

	/** L'étiquette du vin : seulement ce que l'on sait. */
	let { wine, extra = [] }: { wine: Wine; extra?: [string, string | undefined][] } = $props();

	const facts = $derived(
		(
			[
				['Région', wine.region],
				['Appellation', wine.appellation],
				['Mention', wine.designation],
				[wine.grapes.length > 1 ? 'Cépages' : 'Cépage', formatGrapes(wine.grapes)],
				['Millésime', wine.vintage?.toString()],
				['Domaine', wine.estate],
				['Vigneron', wine.winemaker],
				['Prix', wine.priceEuros === undefined ? undefined : formatPrice(wine.priceEuros)],
				['À vérifier', wine.sourceNote],
				...extra
			] as const
		).filter(([, value]) => value)
	);
</script>

<dl>
	{#each facts as [label, value], index (label)}
		<div class={{ price: label === 'Prix' }} style:--index={index}>
			<dt>{label}</dt>
			<dd>{value}</dd>
		</div>
	{/each}
</dl>

<style>
	/* La fiche de la Gazette : une petite étiquette grise, la valeur en gras dessous. */
	dl {
		display: grid;
		gap: 12px;
		width: 100%;
	}
	dt {
		font-size: 13px;
		font-weight: 500;
		line-height: 1.2;
		color: var(--grey-text);
	}
	dd {
		font-size: 17px;
		font-weight: 700;
		line-height: 1.2;
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.price dd {
		margin-top: 2px;
		font: 400 40px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
	}
</style>
