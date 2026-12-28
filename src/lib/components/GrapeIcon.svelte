<script lang="ts">
	import { circle, leaf, tones } from '#lib/design/aroma-shapes.ts';
	import type { WineColor } from '#lib/domain/wine.ts';

	/** Une petite grappe, dans la main des dessins d'arômes : le trait suit la couleur du texte, la tache dit rouge ou blanc. */
	let { color }: { color: WineColor } = $props();

	const berries = [[15, 22], [24, 21], [33, 22], [19.5, 30], [28.5, 30], [24, 38]].map(([x, y]) => circle(x, y, 4.7)).join('');
	const foliage = leaf(25, 13, 66, 15, 5);
	const tints: Record<WineColor, string> = { red: tones.red, white: tones.gold };
</script>

<svg viewBox="4 1 42 44" aria-hidden="true">
	<path d={berries} fill={tints[color]} transform="translate(2 2)" />
	<path d={foliage} fill={tones.olive} transform="translate(2 2)" />
	<path class="line" d="{berries}{foliage}M24 16.300c0-4-.8-7.500-3.500-11.500M27 12.200l8-3.700" />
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
