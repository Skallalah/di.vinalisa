<script lang="ts">
	import { aromaDrawings } from '#lib/design/aroma-drawings.ts';
	import { aromaFrames } from '#lib/design/aroma-frames.ts';

	/** Le dessin d'un arôme, au trait. Il remplit son parent, à la même taille que tous les autres, et suit la couleur du texte. */
	let { id }: { id: string } = $props();
	const { tint, line, colorHex } = $derived(aromaDrawings[id]);
	const [left, top, side] = $derived(aromaFrames[id]);
</script>

<svg viewBox="{left} {top} {side} {side}" style:--pen={(side / 48) * 1.6} aria-hidden="true" data-aroma={id}>
	<path class="tint" d={tint} fill={colorHex} transform="translate(2.2 2.2)" />
	<path class="line" d={line} pathLength="1" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.line {
		fill: none;
		stroke: currentColor;
		stroke-width: var(--pen);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
