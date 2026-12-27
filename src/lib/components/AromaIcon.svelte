<script lang="ts">
	import { aromaDrawings } from '#lib/design/aroma-drawings.ts';

	/** Le dessin d'un arôme, au trait. Il remplit son parent et suit la couleur du texte. */
	let { id }: { id: string } = $props();
	const { tint, line, colorHex } = $derived(aromaDrawings[id]);
</script>

<svg viewBox="0 0 48 48" aria-hidden="true" data-aroma={id}>
	<path class="tint" d={tint} fill={colorHex} transform="translate(2.2 2.2)" />
	<path class="line" d={line} />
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
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
