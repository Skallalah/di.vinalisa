<script lang="ts">
	import type { ServedWine } from '#lib/domain/booklets.ts';
	import { formatGrapes, formatPrice } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import { link } from '#lib/paths.ts';
	import BottleStage from '../BottleStage.svelte';
	import Icon from '../Icon.svelte';
	import NoData from '../NoData.svelte';

	/** Les bouteilles d'une page du carnet, à faire défiler. `from` : le numéro de service de la première. */
	let { title, wines, from }: { title: string; wines: readonly ServedWine[]; from: number } = $props();
	const factsOf = (wine: Wine) =>
		[
			['Région', wine.region],
			['Cépage', formatGrapes(wine.grapes)],
			['Année', wine.vintage],
			['AOC', wine.appellation ?? wine.designation],
			['Domaine', wine.estate],
			['Vigneron', wine.winemaker]
		] as const;
</script>

<section>
	<h2>{title}</h2>
	<ol aria-label={title}>
		{#each wines as { wine, isFavorite }, index (wine.id)}
			<li>
				<a href={link(`/collection/${wine.id}`)} aria-label="Voir la fiche de {wine.title}">
					<div class="bottle"><BottleStage {wine} /></div>
					<div class="words">
						<p class="number">{from + index}{#if isFavorite}<span role="img" aria-label="Coup de cœur de la soirée"><Icon name="medal" size={40} /></span>{/if}</p>
						<h3>{wine.title}</h3>
						<dl>{#each factsOf(wine) as [label, value] (label)}<div><dt>{label}</dt><dd>{#if value}{value}{:else}<NoData />{/if}</dd></div>{/each}</dl>
						{#if wine.priceEuros}<p class="price">{formatPrice(wine.priceEuros).replace(',00', '')}</p>{/if}
					</div>
				</a>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		padding-top: 44px;
	}
	h2 {
		padding-inline: var(--gutter);
		font: italic 400 clamp(33px, 9.600vw, 44px)/1 var(--font-accent);
		letter-spacing: -0.01em;
	}
	ol {
		display: flex;
		margin-top: 22px;
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-padding-inline: var(--gutter);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 min(82vw, 380px);
		scroll-snap-align: start;
	}
	a {
		display: flex;
		align-items: center;
		gap: 16px;
		height: 100%;
		padding-right: 14px;
	}
	.bottle {
		position: relative;
		flex: 0 0 104px;
		height: 372px;
		margin-bottom: 14px;
	}
	/* Hors du flux : Safari mesure sinon la photo à sa taille d'origine. */
	.bottle > :global(*) {
		position: absolute;
		left: 50%;
		translate: -50%;
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	.number {
		display: flex;
		align-items: center;
		gap: 6px;
		font: 800 52px/0.9 var(--font-ui);
		letter-spacing: -0.04em;
	}
	.number span {
		display: grid;
	}
	h3 {
		margin-top: 8px;
		font-size: 27px;
		line-height: 1;
		letter-spacing: -0.03em;
		overflow-wrap: break-word;
	}
	dl {
		display: grid;
		gap: 5px;
		margin-top: 12px;
		font-size: 14.500px;
		line-height: 1.22;
	}
	dt {
		font-size: 12.500px;
		color: rgb(255 255 255 / 0.76);
	}
	dd {
		font-weight: 600;
	}
	.price {
		margin-top: 12px;
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.02em;
		font-variant-numeric: lining-nums;
	}
</style>
