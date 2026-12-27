<script lang="ts">
	import { onMount } from 'svelte';
	import { universes } from '#lib/design/universes.ts';
	import { scoreGuess, type Guess } from '#lib/domain/evening.ts';
	import { formatGrapes } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import BottleStage from '../BottleStage.svelte';
	import LivingGradient from '../LivingGradient.svelte';
	import MaskedBottle from './MaskedBottle.svelte';

	/**
	 * Le moment fort : le noir, un battement, puis la lumière remonte la bouteille et la salle passe
	 * du noir au bordeaux de la dégustation. Toucher l'écran va droit à la fin.
	 */
	let {
		wine,
		guess,
		isStill = false,
		onrevealed
	}: { wine: Wine; guess?: Guess; isStill?: boolean; onrevealed?: () => void } = $props();

	let isDone = $state(false);
	const score = $derived(guess && scoreGuess(wine, guess));
	const facts = $derived(
		[
			{ label: 'Région', truth: wine.region, bet: guess?.region, points: score?.region },
			{ label: 'Cépage', truth: formatGrapes(wine.grapes), bet: guess?.grape, points: score?.grape },
			{ label: 'Millésime', truth: wine.vintage && String(wine.vintage), bet: guess?.vintage && String(guess.vintage), points: score?.vintage }
		].filter(({ truth }) => truth)
	);
	const sparks = Array.from({ length: 34 }, (_, index) => {
		const angle = index * 2.4;
		const reach = 130 + ((index * 53) % 150);
		return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 1.2, size: 3 + (index % 5), delay: (index * 17) % 220 };
	});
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
<div class={['reveal', { done: isDone }]} role="presentation" data-reveal={isDone ? 'done' : 'playing'} onpointerdown={finish} style:color={universes.taste.textColor}>
	<div class="mood"><LivingGradient palette={universes.taste.palette} /></div>
	<div class="beam"></div>
	<div class="scene">
		<div class="bottle">
			<div class="masked"><MaskedBottle {wine} /></div>
			<div class="real"><BottleStage {wine} /></div>
			<div class="edge"></div>
			<div class="sparks" aria-hidden="true">
				{#each sparks as { x, y, size, delay }, index (index)}
					<i style:--x="{x}px" style:--y="{y}px" style:width="{size}px" style:--late="{delay}ms"></i>
				{/each}
			</div>
		</div>
		<div class="story">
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
			{#if score}<p class="total"><b>{score.total}</b> {score.total > 1 ? 'points' : 'point'}</p>{/if}
		</div>
	</div>
</div>

<style>
	.reveal {
		position: relative;
		min-height: min(720px, calc(100svh - var(--tab-bar-height) - 90px));
		overflow: clip;
		display: grid;
	}
	.mood {
		position: absolute;
		inset: 0;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 26px), 0 100%);
		animation: bloom 1500ms 2300ms var(--motion-ease-out) backwards;
	}
	.beam {
		position: absolute;
		inset: -10% 0 0;
		background: conic-gradient(from 160deg at 24% -8%, transparent, rgb(255 214 170 / 0.4) 20deg, transparent 40deg);
		animation: beam 2500ms ease-in both;
	}
	.scene {
		position: relative;
		display: grid;
		grid-template-columns: 41% 1fr;
		align-items: center;
		gap: 12px;
		padding: calc(64px + env(safe-area-inset-top)) var(--gutter) 60px 8px;
	}
	.bottle {
		position: relative;
		justify-self: center;
		height: min(60svh, 540px);
		animation: heartbeat 700ms 500ms ease-in-out 2;
	}
	.masked {
		position: absolute;
		inset: 0;
		animation: vanish 1ms 2700ms both;
	}
	.real {
		height: 100%;
		animation: uncover 1300ms 1700ms cubic-bezier(0.5, 0, 0.2, 1) backwards;
	}
	/* La ligne de lumière qui précède le dévoilement. */
	.edge {
		position: absolute;
		left: -40%;
		right: -40%;
		top: 0;
		height: 5px;
		rotate: -8deg;
		border-radius: 50%;
		background: linear-gradient(90deg, transparent, #fff 50%, transparent);
		box-shadow: 0 0 34px 10px rgb(255 214 150 / 0.75);
		opacity: 0;
		animation: climb 1300ms 1700ms cubic-bezier(0.5, 0, 0.2, 1);
	}
	.sparks {
		position: absolute;
		top: 45%;
		left: 50%;
		pointer-events: none;
	}
	.sparks i {
		position: absolute;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #ffe2a6;
		opacity: 0;
		animation: burst 1300ms calc(2650ms + var(--late)) cubic-bezier(0.1, 0.8, 0.4, 1);
	}
	.story {
		display: grid;
		gap: 14px;
		min-width: 0;
	}
	h1 {
		font-size: clamp(40px, 12vw, 60px);
		line-height: 0.92;
		letter-spacing: -0.045em;
		animation: slam 700ms 2700ms var(--motion-spring) backwards;
	}
	.estate {
		margin-top: -4px;
		font: italic 400 20px/1.15 var(--font-accent);
	}
	dl {
		display: grid;
		gap: 12px;
	}
	dl div,
	.estate {
		animation: settle 520ms calc(3200ms + var(--order, 0) * 420ms) var(--motion-ease-out) backwards;
	}
	dt {
		font-size: 13px;
		font-weight: 700;
	}
	dd {
		font: 400 23px/1.1 var(--font-display);
	}
	dd span {
		display: block;
		margin-top: 3px;
		font: 600 14px/1.2 var(--font-ui);
		opacity: 0.85;
	}
	dd .won {
		width: fit-content;
		padding: 3px 11px 4px;
		border-radius: 999px;
		background: #f3cf85;
		color: #3a1a08;
		font-weight: 800;
		opacity: 1;
	}
	.total {
		margin-top: 16px;
		font: italic 400 22px/1 var(--font-accent);
		animation: slam 700ms 4500ms var(--motion-spring) backwards;
	}
	.total b {
		font: 400 84px/0.75 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.done :is(.mood, .bottle, .real, h1, .estate, dl div, .total) {
		animation: none;
	}
	.done :is(.masked, .edge, .beam, .sparks) {
		display: none;
	}
	@keyframes bloom {
		from {
			opacity: 0;
		}
	}
	@keyframes beam {
		0% {
			opacity: 0;
		}
		30%,
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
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
			clip-path: polygon(-60% 108%, 160% 100%, 160% 110%, -60% 110%);
		}
		to {
			clip-path: polygon(-60% 0%, 160% -10%, 160% 110%, -60% 110%);
		}
	}
	@keyframes climb {
		0% {
			top: 104%;
			opacity: 1;
		}
		85% {
			opacity: 1;
		}
		100% {
			top: -4%;
			opacity: 0;
		}
	}
	@keyframes burst {
		0% {
			opacity: 1;
		}
		100% {
			transform: translate(var(--x), var(--y));
			opacity: 0;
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
			transform: translateX(34px);
			opacity: 0;
		}
	}
	@media (max-height: 720px) {
		.scene {
			padding-block: calc(24px + env(safe-area-inset-top)) 40px;
		}
		.story {
			gap: 8px;
		}
		h1 {
			font-size: 38px;
		}
		dl {
			gap: 6px;
		}
		dd {
			font-size: 19px;
		}
		.total {
			margin-top: 10px;
		}
		.total b {
			font-size: 58px;
		}
	}
</style>
