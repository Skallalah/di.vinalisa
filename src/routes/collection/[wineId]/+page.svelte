<script lang="ts">
	import { page } from '$app/state';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { describeWine, formatGrapes, formatPrice } from '#lib/domain/format.ts';

	const wine = $derived(notebookState.findWine(page.params.wineId ?? ''));
	const mood = $derived(wine && wineMoods[wine.type]);
	const facts = $derived(
		wine
			? ([
					['Région', wine.region],
					['Appellation', wine.appellation],
					[wine.grapes.length > 1 ? 'Cépages' : 'Cépage', formatGrapes(wine.grapes)],
					['Millésime', wine.vintage?.toString()],
					['Domaine', wine.estate],
					['Vigneron', wine.winemaker],
					['Prix', wine.priceEuros === undefined ? undefined : formatPrice(wine.priceEuros)]
				].filter(([, value]) => value) as [string, string][])
			: []
	);
</script>

<svelte:head><title>{wine?.title ?? 'Bouteille introuvable'} | Di.Vinalisa</title></svelte:head>

{#if wine && mood}
	<article style:color={mood.textColor}>
		<div class="scene">
			<div class="stage">
				<LivingGradient palette={mood.palette} />
				<a class="back" href="/collection" aria-label="Retour à la collection"><Icon name="back" /></a>
				<header>
					<h1 style:--letters={wine.title.length}>{wine.title}</h1>
					<p>{describeWine(wine)}</p>
				</header>
				<div class="bottle"><BottleStage {wine} /></div>
				<dl>
					{#each facts as [label, value], index (label)}
						<div style:--index={index}>
							<dt>{label}</dt>
							<dd>{value}</dd>
						</div>
					{/each}
				</dl>
			</div>
		</div>
		<section>
			<h2>Mes dégustations de ce vin</h2>
			<p>À venir. Tes fiches viendront se ranger ici.</p>
			<a href="/deguster">Noter un vin</a>
		</section>
	</article>
{:else}
	<div class="missing">
		<h1>Bouteille introuvable</h1>
		<p>Ce vin n’est pas dans ta collection.</p>
		<a href="/collection">Voir ma collection</a>
	</div>
{/if}

<style>
	.stage {
		position: relative;
		overflow: clip;
		display: grid;
		justify-items: center;
		padding: calc(80px + env(safe-area-inset-top)) var(--gutter) 50px;
	}
	.back {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		left: 12px;
		z-index: 3;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--color-ink);
		color: #fff;
	}
	header {
		position: relative;
		text-align: center;
	}
	h1 {
		font-size: min(calc(150vw / var(--letters)), 118px);
		line-height: 0.9;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	header p {
		margin-top: 10px;
		font-weight: 600;
	}
	.bottle {
		position: relative;
		height: 56svh;
		margin-block: 30px 46px;
	}
	dl {
		position: relative;
		display: grid;
		gap: 14px;
		width: 100%;
	}
	dt {
		font-size: 14px;
		font-weight: 600;
		opacity: 0.85;
	}
	dd {
		font: 400 25px/1.08 var(--font-display);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	section {
		position: relative;
		display: grid;
		justify-items: start;
		gap: 14px;
		padding: 54px var(--gutter) 90px;
		color: var(--color-ink);
		background: var(--color-paper);
	}
	h2 {
		font-size: 38px;
		letter-spacing: -0.02em;
	}
	section a,
	.missing a {
		margin-top: 10px;
		padding: 13px 24px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
	.missing {
		display: grid;
		justify-items: start;
		align-content: center;
		gap: 12px;
		min-height: 80svh;
		padding-inline: var(--gutter);
	}
	.missing h1 {
		font-size: 44px;
		white-space: normal;
	}

	/* Trois temps liés au scroll : la bouteille seule, son identité, puis le carnet. */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.scene {
				height: 330svh;
				view-timeline: --bottle-light block;
			}
			.stage {
				position: sticky;
				top: 0;
				height: 100svh;
				padding: 0;
				display: block;
				container-type: size;
			}
			header {
				position: absolute;
				inset: calc(52px + env(safe-area-inset-top)) 0 auto;
				animation: leave linear both;
				animation-timeline: --bottle-light;
				animation-range: contain 0% contain 26%;
			}
			.bottle {
				position: absolute;
				bottom: calc(var(--bottom-height) + 40px);
				left: 50%;
				height: calc(100svh - var(--bottom-height) - env(safe-area-inset-top) - 244px);
				margin: 0;
				transform: translateX(-50%);
				transform-origin: 50% 78%;
				animation: step-aside ease-in-out both;
				animation-timeline: --bottle-light;
				animation-range: contain 4% contain 62%;
			}
			dl {
				position: absolute;
				top: calc(64px + env(safe-area-inset-top));
				bottom: calc(var(--bottom-height) + 40px);
				left: 48%;
				right: 14px;
				width: auto;
				gap: 0;
				align-content: space-evenly;
			}
			dl > div {
				animation: reveal linear both;
				animation-timeline: --bottle-light;
				animation-range: contain calc(30% + var(--index) * 7%) contain calc(39% + var(--index) * 7%);
			}
		}
	}
	@keyframes leave {
		to {
			opacity: 0;
			transform: translateY(-60px) scale(1.25);
		}
	}
	@keyframes step-aside {
		from {
			transform: translateX(-50%);
		}
		to {
			transform: translateX(calc(-50% - 34cqw)) scale(1.42) rotate(-3deg);
		}
	}
	@keyframes reveal {
		from {
			opacity: 0;
			transform: translateX(40px);
		}
	}
</style>
