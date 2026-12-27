<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import FranceMap from '#lib/components/FranceMap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { describeWine, formatGrapes } from '#lib/domain/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { issue } = $derived(data);
</script>

<svelte:head><title>Dégustation n° {issue.number} | Di.Vinalisa</title></svelte:head>

<article>
	<header>
		<a href="/ressources/gazette" aria-label="Retour à La Gazette"><Icon name="back" /></a>
		<p>La Gazette</p>
		<h1><span>Dégustation</span> <b>{issue.number}</b></h1>
		<p>{issue.wines.length} vins, {issue.regions.length} régions. Les blancs d’abord, les rouges ensuite.</p>
	</header>
	<ol aria-label="Les vins">
		{#each issue.wines as wine, index (wine.id)}
			<li>
				<a href="/collection/{wine.id}" aria-label="{wine.title}, {describeWine(wine)}">
					<div class="bottle"><BottleStage {wine} /></div>
					<div class="words">
						<b>{index + 1}</b>
						<h2>{wine.title}</h2>
						<p>{describeWine(wine)}</p>
						{#if wine.grapes.length}<span>{formatGrapes(wine.grapes)}</span>{/if}
					</div>
				</a>
			</li>
		{/each}
	</ol>
	<section>
		<h2>Le voyage</h2>
		<div class="map"><FranceMap selected={[]} tasted={new Set(issue.regions)} isDark={true} /></div>
		<p>{issue.regions.join(', ')}</p>
	</section>
</article>

<style>
	article {
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(50px + var(--bottom-height) - var(--tab-bar-height));
		overflow: clip;
		background: #000;
		color: #fff;
	}
	header {
		position: relative;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 70px;
		background: radial-gradient(circle at 80% 10%, var(--color-terracotta), var(--color-wine) 60%, #35090d);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	header a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: 0 0 12px -12px;
	}
	header p {
		max-width: 25ch;
		font: italic 400 23px/1.18 var(--font-accent);
	}
	h1 span {
		display: block;
		font-size: clamp(56px, 17vw, 84px);
		letter-spacing: -0.055em;
	}
	h1 b {
		display: block;
		margin: 46px 0 20px;
		font: 400 clamp(230px, 74vw, 350px)/0.74 var(--font-display);
		letter-spacing: -0.08em;
		font-variant-numeric: lining-nums;
	}
	li {
		view-timeline: --bottle-light block;
	}
	li a {
		display: grid;
		grid-template-columns: 42% 1fr;
		align-items: center;
		min-height: min(74svh, 600px);
		padding-inline: 12px var(--gutter);
	}
	li:nth-child(even) a {
		grid-template-columns: 1fr 42%;
		padding-inline: var(--gutter) 12px;
	}
	li:nth-child(even) .bottle {
		order: 2;
	}
	.bottle {
		height: min(62svh, 500px);
	}
	.words b {
		font: 400 82px/0.8 var(--font-display);
		letter-spacing: -0.06em;
		color: var(--color-terracotta);
		font-variant-numeric: lining-nums;
	}
	h2 {
		font-size: clamp(34px, 10vw, 48px);
		line-height: 0.95;
		letter-spacing: -0.04em;
		overflow-wrap: break-word;
	}
	.words p {
		margin-block: 10px 6px;
		font: italic 400 20px/1.2 var(--font-accent);
	}
	.words span {
		font-weight: 600;
	}
	section {
		padding: 30px var(--gutter) 0;
	}
	section h2 {
		font-size: clamp(54px, 16vw, 78px);
	}
	.map {
		position: relative;
		height: 390px;
		margin-inline: calc(-1 * var(--gutter));
	}
	section p {
		font: 400 26px/1.2 var(--font-display);
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bottle {
				animation: pass linear both;
				animation-timeline: --bottle-light;
			}
		}
	}
	@keyframes pass {
		from {
			transform: translateY(70px) rotate(7deg);
		}
		to {
			transform: translateY(-50px) rotate(-5deg);
		}
	}
</style>
