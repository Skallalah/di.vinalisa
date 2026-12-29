<script lang="ts">
	import { drawings, type DrawingName, type LayerKind, type Sketch } from '#lib/design/drawings/index.ts';

	/**
	 * Un dessin de Di.Vinalisa, dans un carré de `size`. Le trait prend la couleur du texte, l'aplat celle de `--solid-ink`.
	 * Il a la même épaisseur d'un dessin à l'autre, et grossit moins vite que lui : fin en grand, lisible en petit.
	 * Chaque couche efface ce qu'elle cache : le fond de la page, quel qu'il soit, se voit à travers.
	 */
	let { name, size = 64 }: { name: DrawingName; size?: number } = $props();
	const uid = $props.id();
	const { box, layers } = $derived<Sketch>(drawings[name]);
	const [left, top, width, height] = $derived(box);
	const pen = $derived((1.15 + size * 0.0085) * (Math.max(width, height) / size));

	/** Ce que chaque couche montre (blanc) ou cache (noir) de l'encre, puis de l'aplat : remplissage, trait. */
	const inks: Record<LayerKind, readonly [fill: string, stroke: string]> = {
		line: ['none', '#fff'], fine: ['none', '#fff'], ink: ['#fff', 'none'], shape: ['#000', '#fff'], solid: ['#000', 'none'], cut: ['#000', 'none'], gleam: ['none', '#000']
	};
	const solids: Record<LayerKind, readonly [fill: string, stroke: string]> = {
		line: ['none', '#000'], fine: ['none', '#000'], ink: ['#000', 'none'], shape: ['#000', '#000'], solid: ['#fff', 'none'], cut: ['#000', 'none'], gleam: ['none', '#000']
	};
</script>

<i aria-hidden="true" data-drawing={name} style:--size="{size}px">
	<svg viewBox="{left} {top} {width} {height}">
		<mask id="{uid}-ink" maskUnits="userSpaceOnUse" x={left - 5} y={top - 5} width={width + 10} height={height + 10}>{@render paint(inks)}</mask>
		<mask id="{uid}-solid" maskUnits="userSpaceOnUse" x={left - 5} y={top - 5} width={width + 10} height={height + 10}>{@render paint(solids)}</mask>
		<rect class="solid" x={left - 5} y={top - 5} width={width + 10} height={height + 10} mask="url(#{uid}-solid)" />
		<rect x={left - 5} y={top - 5} width={width + 10} height={height + 10} mask="url(#{uid}-ink)" />
	</svg>
</i>

{#snippet paint(side: typeof inks)}
	{#each layers as [kind, d], index (index)}
		<path {d} fill={side[kind][0]} stroke={side[kind][1]} stroke-width={kind === 'fine' ? pen * 0.6 : pen} />
	{/each}
{/snippet}

<style>
	i {
		display: block;
		flex: none;
		width: var(--size);
		height: var(--size);
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.solid {
		fill: var(--solid-ink, currentColor);
	}
</style>
