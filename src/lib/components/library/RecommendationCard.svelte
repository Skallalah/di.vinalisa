<script lang="ts">
	import { formatGrapes, formatPrice } from '#lib/domain/format.ts';
	import type { PriceTier, Recommendation } from '#lib/domain/recommendations.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';
	import RegionMiniMap from './RegionMiniMap.svelte';

	/** La fiche des stories : le nom sur le brun, les faits, où la trouver, le prix dans sa pastille. */
	let { pick, tier }: { pick: Recommendation; tier: PriceTier } = $props();
	const { wine } = $derived(pick);
	const region = $derived(regionNames.find((name) => name === wine.region));
	const facts = $derived(
		[
			['Région', wine.region],
			['Cépage', formatGrapes(wine.grapes)],
			['Année', wine.vintage],
			['AOC', wine.appellation]
		].filter(([, value]) => value)
	);
</script>

{#snippet sparkle(x: number, y: number, size: number)}
	<path transform="translate({x} {y}) scale({size})" d="M0-10C.6-2 2-.6 10 0 2 .6.6 2 0 10-.6 2-2 .6-10 0-2-.6-.6-2 0-10Z" />
{/snippet}

{#snippet card()}
	<header><h3 style:--letters={Math.max(wine.title.length, 9)}>{wine.title}</h3>{#if wine.estate}<p>{wine.estate}</p>{/if}</header>
	<div class="facts">
		<dl>{#each facts as [label, value] (label)}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}</dl>
		<div class="where">
			{#if pick.foundAt}<p><Icon name="shop" size={42} /><span class="visually-hidden">Où la trouver : </span>{pick.foundAt}</p>{/if}
			{#if region}<RegionMiniMap {region} size={62} />{/if}
		</div>
		{#if pick.signature}<p class="signature">{pick.signature}</p>{/if}
	</div>
	<div class="mark" aria-hidden="true">
		{#if tier === 'rat'}<Drawing name="rat" size={112} />
		{:else}<svg viewBox="0 0 90 90" width="96">{@render sparkle(46, 52, 3)}{#if tier === 'great'}{@render sparkle(76, 22, 1.700)}{@render sparkle(24, 16, 1.200)}{/if}</svg>{/if}
	</div>
	<b class="price">{formatPrice(wine.priceEuros!).replace(',00', '')}</b>
	<img src={link(wine.imagePath!)} alt="Bouteille {wine.title}" loading="lazy" />
{/snippet}

{#if pick.isTasted}<a class="card" href={link(`/collection/${wine.id}`)}>{@render card()}</a>{:else}<div class="card">{@render card()}</div>{/if}

<style>
	.card {
		position: relative;
		display: block;
		height: 100%;
		min-height: 508px;
		background: var(--color-paper);
		color: var(--color-ink);
		overflow: hidden;
	}
	header {
		display: grid;
		align-content: center;
		height: 112px;
		padding: 0 16px 10px;
		background: #6f4f41;
		color: #fff;
		text-align: center;
	}
	h3 {
		font-size: min(33px, 268px / (var(--letters) * 0.62));
		letter-spacing: -0.015em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	header p {
		margin-top: 5px;
		font-weight: 800;
		text-transform: uppercase;
	}
	.facts {
		width: 59%;
		padding: 18px 0 0 16px;
	}
	dl {
		display: grid;
		gap: 7px;
		font-size: 15px;
		line-height: 1.22;
	}
	dt {
		font-size: 13px;
		font-weight: 800;
		color: var(--color-wine);
	}
	dd {
		font-weight: 600;
	}
	.where {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 16px;
		color: var(--color-wine);
	}
	.where p {
		display: grid;
		justify-items: center;
		width: 92px;
		font-size: 12px;
		font-weight: 700;
		line-height: 1.2;
		text-align: center;
	}
	.signature {
		margin-top: 12px;
		font: italic 400 22px/1 var(--font-accent);
	}
	.mark {
		position: absolute;
		left: 62px;
		bottom: 26px;
		color: #a6a6a6;
		fill: currentColor;
	}
	.price {
		position: absolute;
		left: 14px;
		bottom: 16px;
		display: grid;
		place-items: center;
		width: 78px;
		height: 78px;
		border-radius: 50%;
		background: var(--color-wine);
		color: #fff;
		font: 400 23px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
	}
	/* Le goulot mord sur le bandeau, comme sur les stories. */
	img {
		position: absolute;
		right: 14px;
		bottom: 16px;
		width: auto;
		height: 402px;
		max-width: 38%;
		object-fit: contain;
		object-position: bottom;
		filter: drop-shadow(0 8px 8px rgb(0 0 0 / 0.2));
	}
</style>
