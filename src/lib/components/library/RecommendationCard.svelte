<script lang="ts">
	import { formatGrapes, formatPrice } from '#lib/domain/format.ts';
	import type { PriceTier, Recommendation } from '#lib/domain/recommendations.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';
	import Icon from '../Icon.svelte';
	import RegionMiniMap from './RegionMiniMap.svelte';

	/** Une bouteille recommandée, posée à même le brun de la page : son nom, les faits, où la trouver, son prix. */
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
			{#if pick.foundAt}<p><Icon name="shop" size={34} /><span class="visually-hidden">Où la trouver : </span>{pick.foundAt}</p>{/if}
			{#if region}<RegionMiniMap {region} size={74} />{/if}
		</div>
		{#if pick.signature}<p class="signature">{pick.signature}</p>{/if}
	</div>
	<p class="price">
		<b>{formatPrice(wine.priceEuros!).replace(',00', '')}</b>
		<span class="mark" aria-hidden="true">
			{#if tier === 'rat'}<Drawing name="rat" size={82} />
			{:else}<svg viewBox="6 6 84 78" width="66">{@render sparkle(46, 52, 3)}{#if tier === 'great'}{@render sparkle(76, 22, 1.700)}{@render sparkle(24, 16, 1.200)}{/if}</svg>{/if}
		</span>
	</p>
	<img src={link(wine.imagePath!)} alt="Bouteille {wine.title}" loading="lazy" />
{/snippet}

{#if pick.isTasted}<a class="card" href={link(`/collection/${wine.id}`)}>{@render card()}</a>{:else}<div class="card">{@render card()}</div>{/if}

<style>
	.card {
		--region: #fff;
		--land: rgb(0 0 0 / 0.26);
		position: relative;
		display: grid;
		grid-template: auto 1fr auto / 55% 1fr;
		column-gap: 6px;
		height: 100%;
		min-height: min(560px, 100svh - 270px);
		padding-inline: var(--gutter);
	}
	header {
		grid-column: 1 / -1;
		padding-bottom: 18px;
	}
	h3 {
		font-size: min(46px, (min(100vw, var(--page-width)) - 44px) / (var(--letters) * 0.5));
		line-height: 1;
		letter-spacing: -0.04em;
		white-space: nowrap;
	}
	header p {
		margin-top: 5px;
		font-size: 17px;
		font-weight: 700;
	}
	dl {
		display: grid;
		gap: 9px;
		font-size: 16px;
		line-height: 1.22;
	}
	dt {
		font: italic 400 17px/1.15 var(--font-accent);
	}
	dd {
		font-weight: 700;
	}
	.where {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 18px;
	}
	.where p {
		display: grid;
		justify-items: start;
		gap: 4px;
		max-width: 104px;
		font-size: 15px;
		font-weight: 700;
		line-height: 1.2;
	}
	.signature {
		margin-top: 14px;
		font: italic 400 24px/1 var(--font-accent);
	}
	.price {
		align-self: end;
		display: flex;
		align-items: center;
		gap: 14px;
		padding-top: 18px;
	}
	.price b {
		font: 400 50px/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.mark {
		fill: currentColor;
	}
	img {
		grid-area: 2 / 2 / 4 / 3;
		align-self: end;
		justify-self: center;
		width: 100%;
		height: clamp(300px, 100svh - 350px, 470px);
		object-fit: contain;
		object-position: bottom;
		filter: drop-shadow(0 12px 12px rgb(30 12 5 / 0.38));
	}
</style>
