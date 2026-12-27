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
		<div style:--index={index}>
			<dt>{label}</dt>
			<dd>{value}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		gap: 14px;
		width: 100%;
	}
	dt {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
	}
	dd {
		font: 400 25px/1.08 var(--font-display);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
</style>
