<script lang="ts">
	import type { Scale } from '#lib/domain/robe.ts';
	import { motion } from '#lib/design/tokens.ts';

	/**
	 * L'appréciation : le dégradé du logo s'ouvre et se réchauffe à mesure que le vin plaît.
	 * Remplit la largeur de son parent. Le chiffre est lu par les commandes, ou le texte, d'à côté.
	 */
	let { rating }: { rating: Scale | null } = $props();
	let ring = $state<HTMLElement>();
	let previous: Scale | null | undefined;

	$effect(() => {
		const isChange = previous !== undefined && rating !== null && rating !== previous;
		previous = rating;
		if (!isChange || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		// Une onde quitte le cercle, comme à la surface d'un verre qu'on pose.
		ring?.animate(
			[{ transform: 'scale(0.55)', opacity: 0.7 }, { transform: 'scale(1.25)', opacity: 0 }],
			{ duration: motion.reveal, easing: motion.easeOut }
		);
	});
</script>

<div class={['bloom', { empty: !rating }]} style:--level={rating ?? 0} aria-hidden="true">
	<i class="ring" bind:this={ring}></i>
	<div class="petal"><i></i><i></i><i></i><i></i><i></i></div>
	{#key rating}<b>{rating ?? ''}</b>{/key}
</div>

<style>
	.bloom {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		container-type: inline-size;
	}
	.petal,
	.ring {
		position: absolute;
		inset: 0;
		border-radius: 50%;
	}
	.ring {
		border: 2px solid var(--color-terracotta);
		opacity: 0;
	}
	.petal {
		overflow: hidden;
		background: var(--color-terracotta);
		mask-image: radial-gradient(closest-side, #000 74%, transparent);
		scale: calc(0.5 + var(--level) * 0.1);
		rotate: calc(var(--level) * 64deg);
		/* À 1, il ne reste que les gris du logo ; à 5, tout son rouge. */
		filter: saturate(calc(0.1 + var(--level) * 0.2));
		transition:
			scale 1100ms var(--motion-spring),
			rotate 1100ms var(--motion-ease-out),
			filter 700ms;
	}
	.empty .petal {
		opacity: 0.35;
	}
	.petal i {
		position: absolute;
		width: 78%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(closest-side, var(--spot) 30%, transparent);
	}
	.petal i:nth-child(1) {
		--spot: var(--color-wine);
		top: -14%;
		left: -12%;
	}
	.petal i:nth-child(2) {
		--spot: var(--color-brown);
		top: -20%;
		right: -16%;
	}
	.petal i:nth-child(3) {
		--spot: #98908c;
		bottom: -16%;
		right: -26%;
	}
	.petal i:nth-child(4) {
		--spot: var(--color-wine);
		bottom: -26%;
		left: 14%;
	}
	.petal i:nth-child(5) {
		--spot: var(--color-brown);
		bottom: 4%;
		left: -36%;
	}
	b {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding-bottom: 2%;
		font: 400 44cqw/1 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
		color: #fff;
		animation: rise 620ms var(--motion-ease-out);
	}
	@keyframes rise {
		from {
			transform: translateY(24%);
			opacity: 0;
		}
	}
</style>
