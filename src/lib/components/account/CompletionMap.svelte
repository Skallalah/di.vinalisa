<script lang="ts">
	import { appellationKey } from '#lib/domain/collection.ts';
	import { completionShade, type GroupProgress, type RegionProgress } from '#lib/domain/progress.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { appellationPoints } from '#lib/map/appellations.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';

	/**
	 * Le vignoble, d'autant plus foncé qu'on en a goûté les appellations. Toucher une région la demande ;
	 * toucher à côté demande l'ensemble.
	 * Avec `region` : cette région en grand, un point par AOC, plein quand elle est goûtée.
	 */
	let {
		regions,
		region,
		highlighted,
		onselect
	}: {
		regions: readonly RegionProgress[];
		region?: RegionName;
		highlighted?: GroupProgress;
		onselect?: (name?: RegionName) => void;
	} = $props();

	const country = { left: 32, top: 0, width: 512, height: 524 };
	const view = $derived.by(() => {
		if (!region) return country;
		const [left, top, right, bottom] = regionShapes.find(({ name }) => name === region)!.bounds;
		// Un peu d'air autour, et jamais trop près : la région se situe encore.
		const [width, height] = [Math.max((right - left) * 1.25, 110), Math.max((bottom - top) * 1.3, 90)];
		return { left: (left + right - width) / 2, top: (top + bottom - height) / 2, width, height };
	});
	/** Taille d'un point : la même à l'écran quel que soit l'agrandissement. */
	const unit = $derived(Math.max(view.width / 390, view.height / 290));
	const byName = $derived(new Map(regions.map((entry) => [entry.name, entry])));
	const pins = $derived(
		(region ? byName.get(region)!.groups : []).flatMap((group) =>
			group.appellations.flatMap(({ name, wines }) => {
				const point = appellationPoints[appellationKey(name)];
				return point ? [{ name, point, isTasted: wines.length > 0, isDimmed: !!highlighted && highlighted.title !== group.title }] : [];
			})
		)
			// Les AOC goûtées se dessinent en dernier : aucune voisine ne les cache.
			.sort((a, b) => Number(a.isTasted) - Number(b.isTasted))
	);
	function press(event: KeyboardEvent, name: RegionName) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		onselect?.(name);
	}
	const describe = ({ name, percent, tasted, total }: RegionProgress) => `${name}, ${percent} % des appellations, ${tasted} sur ${total}`;
</script>

<svg
	viewBox="{view.left} {view.top} {view.width} {view.height}"
	class={{ close: region }}
	role={region ? 'img' : 'group'}
	aria-label={region ? `Les AOC de la région ${region}` : 'Carte de ma progression'}
>
	<path class="land" role="presentation" d={landPath} onclick={() => onselect?.()} />
	{#if !region}
		<!-- Une bordure invisible, dessous, agrandit les petites régions sous le doigt. -->
		{#each regionShapes as { name, path } (name)}
			<path class="touch" role="presentation" d={path} onclick={() => onselect?.(name)} />
		{/each}
	{/if}
	{#each regionShapes as { name, path } (name)}
		{#if region}
			<path class={['region', { other: name !== region }]} d={path} />
		{:else}
			<g role="button" tabindex="0" aria-label={describe(byName.get(name)!)} onclick={() => onselect?.(name)} onkeydown={(event) => press(event, name)}>
				<path class="region" d={path} style:--shade="{completionShade(byName.get(name)!) * 100}%" />
			</g>
		{/if}
	{/each}
	{#each pins as { name, point: [x, y], isTasted, isDimmed } (name)}
		<circle class={{ tasted: isTasted, dimmed: isDimmed }} cx={x} cy={y} r={(isTasted ? 7 : 4) * unit} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.close {
		overflow: visible;
	}
	.land {
		fill: #fff;
		stroke: rgb(60 25 15 / 0.42);
		stroke-width: 1.1;
		vector-effect: non-scaling-stroke;
	}
	.region {
		fill: color-mix(in oklab, var(--color-wine) var(--shade, 16%), #e4dad3);
		fill-rule: evenodd;
	}
	.other {
		opacity: 0.4;
	}
	.touch {
		fill: transparent;
		stroke: transparent;
		stroke-width: 24;
		pointer-events: all;
		cursor: pointer;
	}
	g {
		cursor: pointer;
	}
	g:focus-visible {
		outline: 0;
	}
	g:focus-visible .region {
		stroke: var(--color-terracotta);
		stroke-width: 4;
		vector-effect: non-scaling-stroke;
	}
	g:active .region {
		fill: #000;
	}
	circle {
		fill: #fff;
		stroke: var(--color-wine);
		stroke-width: 1.4;
		vector-effect: non-scaling-stroke;
		transition: opacity var(--motion-base);
	}
	.tasted {
		fill: var(--color-wine);
	}
	.dimmed {
		opacity: 0.18;
	}
</style>
