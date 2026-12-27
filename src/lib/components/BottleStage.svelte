<script lang="ts">
	import LivingGradient from './LivingGradient.svelte';
	import { universes, type Universe } from '#lib/design/universes.ts';
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine, WineType } from '#lib/domain/wine.ts';
	import { link } from '#lib/paths.ts';

	/**
	 * Un vin, mis en scène à la hauteur de son parent. Sans photo : son nom et sa couleur.
	 * Avec une photo prise par la personne : la photo, telle quelle.
	 *
	 * La photo d'une bouteille détourée, éclairée par l'app. Un reflet découpé par la
	 * transparence de la photo la traverse, au rythme de la timeline CSS nommée
	 * --bottle-light si un parent en déclare une.
	 */
	let { wine }: { wine: Wine } = $props();

	const name = $derived([wine.title, describeWine(wine)].filter(Boolean).join(', '));
	/** Sans photo, une étiquette : bordeaux pour un rouge, beige pour un blanc, blanche pour des bulles. */
	const labels: Record<WineType, Universe> = { red: 'taste', white: 'share', sparkling: 'learn' };
	const label = $derived(universes[labels[wine.type]]);
	const isSnapshot = $derived(wine.imagePath?.startsWith('data:'));
</script>

<div class="bottle" data-bottle={wine.id}>
	<div class="ground"></div>
	{#if !wine.imagePath}
		<div class="plate" role="img" aria-label="{name}, sans photo" style:color={label.textColor}>
			<LivingGradient palette={label.palette} />
			<strong style:--letters={Math.max(wine.title.length, 7)}>{wine.title}</strong>
		</div>
	{:else if isSnapshot}
		<img class="snapshot" src={link(wine.imagePath)} alt="Bouteille {name}" draggable="false" />
	{:else}
	<img
		src={link(wine.imagePath)}
		alt="Bouteille {name}"
		draggable="false"
		decoding="sync"
	/>
	<div class="light" style:mask-image="url({link(wine.imagePath)})"></div>
	{/if}
</div>

<style>
	.bottle {
		position: relative;
		height: 100%;
		width: fit-content;
	}
	img {
		height: 100%;
		width: auto;
		max-width: none;
	}
	/* Le nom se lit de bas en haut, comme sur le dos d'une bouteille couchée. */
	.plate {
		position: relative;
		height: 100%;
		aspect-ratio: 0.31;
		overflow: hidden;
		container-type: size;
		clip-path: polygon(0 2%, 100% 0, 100% 100%, 0 100%);
	}
	.plate::after {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 34%, transparent);
	}
	strong {
		position: absolute;
		left: 50%;
		bottom: 5cqh;
		width: 88cqh;
		translate: 0 0;
		transform-origin: 0 100%;
		transform: rotate(-90deg) translateY(50%);
		font: 400 min(calc(178cqh / var(--letters)), 58cqw) / 1 var(--font-display);
		letter-spacing: -0.04em;
		white-space: nowrap;
	}
	.snapshot {
		height: 100%;
		aspect-ratio: 0.5;
		object-fit: cover;
		border-radius: 6px;
	}
	.ground {
		position: absolute;
		bottom: -2.5%;
		left: 50%;
		width: 210%;
		height: 7%;
		translate: -50%;
		background: radial-gradient(closest-side, rgb(0 0 0 / 0.55), rgb(0 0 0 / 0.18) 50%, transparent);
	}
	.light {
		position: absolute;
		inset: 0;
		mask-size: 100% 100%;
		overflow: hidden;
	}
	.light::before {
		content: '';
		position: absolute;
		inset: -20% -120%;
		background: linear-gradient(
			100deg,
			transparent 40%,
			rgb(255 255 255 / 0.1) 45%,
			rgb(255 255 255 / 0.42) 50%,
			rgb(255 255 255 / 0.08) 54%,
			transparent 60%
		);
		transform: translateX(-60%);
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.light::before {
				animation: sweep linear both;
				animation-timeline: --bottle-light;
			}
		}
	}
	@keyframes sweep {
		from {
			transform: translateX(-60%);
		}
		to {
			transform: translateX(60%);
		}
	}
</style>
