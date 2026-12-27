<script lang="ts">
	import { onMount } from 'svelte';
	import { scoreGuess, type Guess } from '#lib/domain/evening.ts';
	import { formatGrapes } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import BottleStage from '../BottleStage.svelte';
	import MaskedBottle from './MaskedBottle.svelte';

	/**
	 * Le moment fort : le noir, un battement, puis un grand parallélogramme blanc balaie la page et
	 * découvre la bouteille, son numéro, son nom et ses faits. Toucher l'écran va droit à la fin.
	 */
	let {
		wine,
		guess,
		isStill = false,
		number,
		onrevealed
	}: { wine: Wine; guess?: Guess; isStill?: boolean; /** Le rang du vin dans la soirée. */ number: number; onrevealed?: () => void } = $props();

	let isDone = $state(false);
	const score = $derived(guess && scoreGuess(wine, guess));
	const facts = $derived(
		[
			{ label: 'Région', truth: wine.region, bet: guess?.region, points: score?.region },
			{ label: 'Cépage', truth: formatGrapes(wine.grapes), bet: guess?.grape, points: score?.grape },
			{ label: 'Millésime', truth: wine.vintage && String(wine.vintage), bet: guess?.vintage && String(guess.vintage), points: score?.vintage }
		].filter(({ truth }) => truth)
	);
	function finish() {
		if (isDone) return;
		isDone = true;
		onrevealed?.();
	}
	onMount(() => {
		if (isStill || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
		const timer = setTimeout(finish, 5200);
		return () => clearTimeout(timer);
	});
</script>

<!-- Le raccourci tactile ne fait qu'abréger l'animation : rien n'en dépend. -->
<div class={['reveal', { done: isDone }]} role="presentation" data-reveal={isDone ? 'done' : 'playing'} onpointerdown={finish}>
	<div class="scene">
		<div class="story">
			<span class="number" aria-hidden="true">{number}</span>
			<h1>{wine.title}</h1>
			{#if wine.estate && wine.estate !== wine.title}<p class="estate">{wine.estate}</p>{/if}
			<dl>
				{#each facts as { label, truth, bet, points }, index (label)}
					<div style:--order={index}>
						<dt>{label}</dt>
						<dd>
							{truth}
							{#if score}
								<span class={{ won: points }}>{points ? `+${points}` : bet ? `Ton pari : ${bet}` : 'Pas de pari'}</span>
							{/if}
						</dd>
					</div>
				{/each}
			</dl>
		</div>
		<div class="bottle">
			<div class="masked"><MaskedBottle {wine} /></div>
			<div class="real"><BottleStage {wine} /></div>
		</div>
		{#if score}<p class="total"><b>{score.total}</b> {score.total > 1 ? 'points' : 'point'}</p>{/if}
	</div>
	<div class="sweep" aria-hidden="true"></div>
</div>

<style>
	/* Le vin révélé tient la page à lui seul : le classement attend sous le pli, même sans pari. */
	.reveal {
		position: relative;
		display: grid;
		align-content: center;
		min-height: calc(100svh - var(--tab-bar-height) - 90px);
		overflow: clip;
	}
	.scene {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 36%;
		align-content: start;
		column-gap: 12px;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 22px;
	}
	.story {
		display: grid;
		align-content: start;
		gap: 10px;
		min-width: 0;
		overflow-wrap: break-word;
	}
	.number {
		font: italic 800 150px/0.8 var(--font-ui);
		letter-spacing: -0.07em;
		animation: slam 700ms 2500ms var(--motion-spring) backwards;
	}
	h1 {
		font-size: clamp(36px, 10.5vw, 54px);
		line-height: 0.94;
		letter-spacing: -0.04em;
		animation: slam 700ms 2700ms var(--motion-spring) backwards;
	}
	.estate {
		margin-top: -4px;
		font: italic 400 20px/1.15 var(--font-accent);
	}
	dl div,
	.estate {
		animation: settle 520ms calc(3200ms + var(--order, 0) * 420ms) var(--motion-ease-out) backwards;
	}
	dl div {
		padding-block: 9px 10px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
	}
	dt {
		font-size: 13px;
		font-weight: 600;
		color: var(--grey-text);
	}
	/* Le gain se pose à côté de la réponse : le total reste au-dessus du bouton. */
	dd {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 2px 8px;
		font: 400 23px/1.1 var(--font-display);
	}
	dd span {
		font: 600 13px/1.25 var(--font-ui);
		color: var(--grey-text);
	}
	/* Gagné : un parallélogramme blanc et son signe « + ». */
	dd .won {
		padding: 3px 16px 4px;
		background: #fff;
		color: #000;
		clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
		font: italic 800 17px/1.2 var(--font-ui);
	}
	/* La bouteille monte sur toute la hauteur de la page, éclairée par un pan incliné. */
	.bottle {
		position: relative;
		align-self: stretch;
		min-height: 340px;
		margin-top: 46px;
		animation: heartbeat 700ms 500ms ease-in-out 2;
	}
	.bottle::before {
		content: '';
		position: absolute;
		inset: 12% -40px 0 -8px;
		background: var(--grey-2);
		clip-path: polygon(46px 0, 100% 0, calc(100% - 46px) 100%, 0 100%);
		animation: bloom 700ms 2400ms var(--motion-ease-out) backwards;
	}
	.masked,
	.real {
		position: absolute;
		inset: 0;
		display: flex;
		justify-content: center;
	}
	.masked {
		animation: vanish 1ms 2250ms both;
	}
	.real {
		animation: uncover 1ms 2250ms both;
	}
	.total {
		grid-column: 1 / -1;
		display: flex;
		align-items: flex-end;
		gap: 12px;
		margin-top: 16px;
		padding-top: 10px;
		border-top: 3px solid #fff;
		font: italic 400 28px/1 var(--font-accent);
		animation: slam 700ms 4500ms var(--motion-spring) backwards;
		transform-origin: 0 50%;
	}
	.total b {
		font: 400 150px/0.85 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
	}
	/* Le grand parallélogramme : il couvre la bouteille au moment où elle change. */
	.sweep {
		position: absolute;
		inset: 0 auto 0 0;
		width: 170%;
		background: #fff;
		clip-path: polygon(22% 0, 100% 0, 78% 100%, 0 100%);
		transform: translateX(-101%);
		animation: sweep 1100ms 1700ms cubic-bezier(0.7, 0, 0.3, 1);
		pointer-events: none;
	}
	.done :is(.number, .bottle, .real, h1, .estate, dl div, .total),
	.done .bottle::before {
		animation: none;
	}
	.done :is(.masked, .sweep) {
		display: none;
	}
	@keyframes bloom {
		from {
			opacity: 0;
		}
	}
	@keyframes sweep {
		from {
			transform: translateX(-101%);
		}
		to {
			transform: translateX(80%);
		}
	}
	@keyframes heartbeat {
		30% {
			transform: scale(1.045);
		}
		60% {
			transform: scale(0.99);
		}
	}
	@keyframes vanish {
		to {
			visibility: hidden;
		}
	}
	@keyframes uncover {
		from {
			visibility: hidden;
		}
	}
	@keyframes slam {
		from {
			transform: scale(1.5);
			opacity: 0;
		}
	}
	@keyframes settle {
		from {
			transform: translateX(-34px);
			opacity: 0;
		}
	}
	@media (max-height: 720px) {
		.scene {
			padding-block: calc(10px + env(safe-area-inset-top)) 12px;
		}
		.story {
			gap: 5px;
		}
		.number {
			font-size: 84px;
		}
		h1 {
			font-size: 34px;
		}
		dl div {
			padding-block: 5px 6px;
		}
		dd {
			font-size: 19px;
		}
		.total {
			margin-top: 8px;
		}
		.total b {
			font-size: 96px;
		}
	}
</style>
