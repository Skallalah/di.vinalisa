<script lang="ts">
	import type { RegionName } from '#lib/domain/regions.ts';
	import { landPath, mapSize, regionShapes } from '#lib/map/france.ts';

	/** Le vignoble français. Sur noir, la carte se déplace et s'approche des régions choisies. */
	let {
		selected,
		tasted,
		isDark = false,
		onselect
	}: {
		selected: readonly string[];
		tasted: ReadonlySet<string>;
		isDark?: boolean;
		/** Rend les régions touchables. */
		onselect?: (name: RegionName) => void;
	} = $props();

	let box = $state({ width: 390, height: 280 });

	const view = $derived.by(() => {
		const fit = Math.min(box.width / mapSize.width, box.height / mapSize.height);
		// Sur papier, la France reste entière : les régions choisies se lisent à leur couleur et leur contour.
		const shapes = isDark ? regionShapes.filter(({ name }) => selected.includes(name)) : [];
		const edge = (at: number, pick: (...values: number[]) => number) => pick(...shapes.map(({ bounds }) => bounds[at]));
		const [left, top, right, bottom] = shapes.length
			? [edge(0, Math.min), edge(1, Math.min), edge(2, Math.max), edge(3, Math.max)]
			: [0, 0, mapSize.width, mapSize.height];
		const wanted = Math.min((box.width * 0.46) / (right - left), (box.height * 0.42) / (bottom - top)) / fit;
		// Assez près pour reconnaître la région, assez loin pour la situer en France.
		const zoom = shapes.length ? Math.min(2.5, Math.max(1.15, wanted)) : isDark ? 0.94 : 0.98;
		const scale = fit * zoom;
		return {
			width: mapSize.width * fit,
			transform: `translate(${box.width / 2 - ((left + right) / 2) * scale}px, ${box.height * (shapes.length ? 0.4 : 0.5) - ((top + bottom) / 2) * scale}px) scale(${zoom})`
		};
	});
	const isSelected = (name: RegionName) => selected.includes(name);
</script>

<div
	class={['map', { dark: isDark }, { overview: !selected.length }]}
	aria-hidden="true"
	data-map-selection={selected.join()}
	bind:clientWidth={box.width}
	bind:clientHeight={box.height}
>
	<svg viewBox="0 0 {mapSize.width} {mapSize.height}" style:width="{view.width}px" style:transform={view.transform}>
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
	/* Sur papier, comme la carte des Régions : trait noir, vignes grises, goûtées en bordeaux. */
	.map {
		--line: #000;
		--ground: #fff;
		--vine: #c9c7c5;
		--known: #c49a95;
		--chosen: var(--color-wine);
		--chosen-line: var(--color-wine);
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	/* Sans région choisie, les goûtées se disent en bordeaux plein, comme sur la carte des Régions. */
	.overview:not(.dark) {
		--known: var(--color-wine);
	}
	.dark {
		--line: rgb(255 255 255 / 0.55);
		--ground: #161514;
		--vine: #34312f;
		--known: #8a5a58;
		/* Le bordeaux dit « goûté », éclairci pour le noir ; le liseré blanc porte le contraste. */
		--chosen: #94292b;
		--chosen-line: #fff;
		/* Du texte passe devant la carte : ses bords s'effacent. */
		mask-image: linear-gradient(transparent, #000 14%, #000 62%, transparent 96%);
	}
	svg {
		display: block;
		overflow: visible;
		transform-origin: 0 0;
		transition: transform 1000ms cubic-bezier(0.3, 0.9, 0.25, 1);
	}
	path {
		transition: fill var(--motion-slow);
	}
	.land {
		fill: var(--ground);
		stroke: var(--line);
		stroke-width: 1.1;
		stroke-linejoin: round;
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
	/* Épaissi par son contour et bien plus sombre : le choix ne tient pas qu’à une teinte. */
	.selected {
		fill: var(--chosen);
		stroke: var(--chosen-line);
		stroke-width: 1.2;
		vector-effect: non-scaling-stroke;
	}
</style>
