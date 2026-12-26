<script lang="ts">
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, mapSize, regionShapes } from '#lib/map/france.ts';

	/** Le vignoble français. La carte se déplace et s'approche des régions choisies. */
	let {
		selected,
		tasted,
		isDark,
		hand,
		onselect
	}: {
		selected: readonly string[];
		tasted: ReadonlySet<string>;
		isDark: boolean;
		/** Le déplacement et le zoom faits à la main, par-dessus le cadrage automatique. */
		hand?: { x: number; y: number; zoom: number; isHeld: boolean };
		/** Rend les régions touchables. */
		onselect?: (name: RegionName) => void;
	} = $props();

	let box = $state({ width: 390, height: 280 });

	const view = $derived.by(() => {
		const fit = Math.min(box.width / mapSize.width, box.height / mapSize.height);
		const shapes = regionShapes.filter(({ name }) => selected.includes(name));
		const edge = (at: number, pick: (...values: number[]) => number) => pick(...shapes.map(({ bounds }) => bounds[at]));
		const [left, top, right, bottom] = shapes.length
			? [edge(0, Math.min), edge(1, Math.min), edge(2, Math.max), edge(3, Math.max)]
			: [0, 0, mapSize.width, mapSize.height];
		const wanted = Math.min((box.width * 0.46) / (right - left), (box.height * 0.42) / (bottom - top)) / fit;
		// Assez près pour reconnaître la région, assez loin pour la situer en France.
		const zoom = shapes.length ? Math.min(2.5, Math.max(1.15, wanted)) : 0.94;
		const scale = fit * zoom;
		return {
			width: mapSize.width * fit,
			transform: `translate(${box.width / 2 - ((left + right) / 2) * scale}px, ${box.height * (shapes.length ? 0.4 : 0.5) - ((top + bottom) / 2) * scale}px) scale(${zoom})`
		};
	});
	const isSelected = (name: RegionName) => selected.includes(name);
</script>

<div
	class={['map', { dark: isDark }]}
	aria-hidden="true"
	data-map-selection={selected.join()}
	bind:clientWidth={box.width}
	bind:clientHeight={box.height}
>
	<svg viewBox="0 0 {mapSize.width} {mapSize.height}" style:width="{view.width}px" class={{ held: hand?.isHeld }} style:transform={hand ? `translate(${hand.x}px, ${hand.y}px) scale(${hand.zoom}) ${view.transform}` : view.transform}>
		<path class="land" d={landPath} />
		{#each regionShapes as { name, path } (name)}
			<path class={['region', { tasted: tasted.has(name), selected: isSelected(name) }]} d={path} />
		{/each}
		{#if onselect}
			<!-- Une bordure invisible agrandit les petites régions sous le doigt. -->
			{#each regionShapes as { name, path } (name)}
				<path class="touch" role="presentation" d={path} onclick={() => onselect(name)} />
			{/each}
		{/if}
	</svg>
</div>

<style>
	.map {
		--line: rgb(60 25 15 / 0.32);
		--ground: rgb(255 255 255 / 0.5);
		--vine: rgb(60 25 15 / 0.13);
		--known: rgb(139 104 88 / 0.5);
		--chosen: var(--color-wine);
		position: absolute;
		inset: 0;
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 14%, #000 62%, transparent 96%);
	}
	.dark {
		--line: rgb(255 255 255 / 0.42);
		--ground: rgb(255 255 255 / 0.09);
		--vine: rgb(255 255 255 / 0.12);
		--known: rgb(255 255 255 / 0.55);
		--chosen: #fff;
	}
	svg {
		display: block;
		overflow: visible;
		transform-origin: 0 0;
		transition: transform 1000ms cubic-bezier(0.3, 0.9, 0.25, 1);
	}
	.held {
		transition: none;
	}
	path {
		transition: fill var(--motion-slow);
	}
	.land {
		fill: var(--ground);
		stroke: var(--line);
		stroke-width: 1.2;
		vector-effect: non-scaling-stroke;
	}
	.region {
		fill: var(--vine);
		fill-rule: evenodd;
	}
	.touch {
		fill: transparent;
		stroke: transparent;
		stroke-width: 18;
		pointer-events: all;
		cursor: pointer;
	}
	.tasted {
		fill: var(--known);
	}
	.selected {
		fill: var(--chosen);
	}
</style>
