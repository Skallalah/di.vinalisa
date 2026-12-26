<script lang="ts">
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';

	/**
	 * La photo d'une bouteille, éclairée par l'app. Un reflet découpé par la
	 * transparence de la photo la traverse, au rythme de la timeline CSS nommée
	 * --bottle-light si un parent en déclare une.
	 */
	let { wine }: { wine: Wine } = $props();
</script>

<div class="bottle" data-bottle={wine.id}>
	<div class="ground"></div>
	<img
		src={wine.imagePath}
		alt="Bouteille {[wine.title, describeWine(wine)].filter(Boolean).join(', ')}"
		draggable="false"
		decoding="sync"
	/>
	<div class="light" style:mask-image="url({wine.imagePath})"></div>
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
