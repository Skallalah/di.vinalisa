<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { issues, printedEditions } from '#lib/domain/gazette.ts';
</script>

<svelte:head><title>La Gazette | Di.Vinalisa</title></svelte:head>

<div class="page">
	<header>
		<a href="/ressources" aria-label="Retour aux ressources"><Icon name="back" /></a>
		<h1>La Gazette</h1>
		<p>Les dégustations Di.Vinalisa, bouteille par bouteille.</p>
	</header>
	<ul class="issues" aria-label="Numéros">
		{#each issues as { number, wines, regions } (number)}
			<li>
				<a href="/ressources/gazette/{number}" aria-label="Dégustation numéro {number}, {wines.length} vins">
					<b>{number}</b>
					<div class="bottles">
						{#each wines.filter(({ imagePath }) => imagePath).slice(0, 3) as wine (wine.id)}<div><BottleStage {wine} /></div>{/each}
					</div>
					<strong>Dégustation n° {number}</strong>
					<span>{wines.length} vins, {regions.length} régions</span>
				</a>
			</li>
		{/each}
	</ul>
	<section>
		<h2>Les éditions PDF</h2>
		<ul>
			{#each printedEditions as edition (edition)}<li>{edition}<span>À venir</span></li>{/each}
		</ul>
	</section>
</div>

<style>
	.page {
		min-height: 100svh;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(44px + var(--bottom-height) - var(--tab-bar-height));
		overflow: clip;
		background: #000;
		color: #fff;
	}
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 18px;
	}
	header a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: 0 0 18px -12px;
	}
	h1 {
		font-size: clamp(66px, 20.500vw, 100px);
		line-height: 0.84;
		letter-spacing: -0.06em;
	}
	header p {
		max-width: 26ch;
		margin-top: 14px;
		font: italic 400 23px/1.15 var(--font-accent);
	}
	.issues {
		display: flex;
		gap: 12px;
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-padding-inline: var(--gutter);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.issues li {
		flex: 0 0 84%;
		scroll-snap-align: start;
	}
	.issues a {
		position: relative;
		display: grid;
		align-content: end;
		height: 500px;
		padding: 22px;
		overflow: hidden;
		background: radial-gradient(circle at 74% 24%, var(--color-terracotta), var(--color-wine) 58%, #35090d);
	}
	.issues b {
		position: absolute;
		top: -8px;
		left: 14px;
		font: 400 250px/0.9 var(--font-display);
		letter-spacing: -0.08em;
		font-variant-numeric: lining-nums;
	}
	.bottles {
		position: absolute;
		inset: 46px 0 100px 21%;
		display: flex;
	}
	.bottles div {
		flex: 1;
		min-width: 0;
	}
	.bottles div:nth-child(2) {
		translate: 0 16px;
	}
	.issues strong {
		position: relative;
		font: 400 35px/1 var(--font-display);
		letter-spacing: -0.035em;
	}
	.issues span {
		position: relative;
		margin-top: 4px;
		font-weight: 600;
	}
	section {
		padding: 52px var(--gutter) 0;
	}
	h2 {
		margin-bottom: 16px;
		font-size: 40px;
		letter-spacing: -0.04em;
	}
	section li {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding-block: 9px;
		font-weight: 600;
	}
	section span {
		flex: none;
		font: italic 400 18px/1.4 var(--font-accent);
	}
</style>
