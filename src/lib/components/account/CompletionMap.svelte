<script lang="ts">
	import { goto } from '$app/navigation';
	import { appellationKey } from '#lib/domain/collection.ts';
	import { completionShade, type RegionProgress } from '#lib/domain/progress.ts';
	import { regionSlug } from '#lib/domain/region-guide.ts';
	import type { RegionName } from '#lib/domain/regions.ts';
	import { appellationPoints } from '#lib/map/appellations.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';

	/**
	 * Le vignoble, d'autant plus foncé qu'on en a goûté les appellations. Chaque région mène à son écran,
	 * le reste de la carte à la liste.
	 * Avec `region` : cette région en grand, un point par appellation située, plein quand elle est goûtée.
	 * Avec `names` : la carte se resserre sur ces appellations, les autres s'effacent. Si aucune n'est située,
	 * la région reste seule, sans point qui ferait croire le contraire.
	 */
	let { regions, region, names }: { regions: readonly RegionProgress[]; region?: RegionName; names?: readonly string[] } = $props();

	const country = { left: 32, top: 0, width: 512, height: 524 };
	const pointOf = (name: string) => appellationPoints[appellationKey(name)];
	const view = $derived.by(() => {
		if (!region) return country;
		const points = (names ?? []).flatMap((name) => [pointOf(name) ?? []].filter((point) => point.length));
		const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
		const [left, top, right, bottom] = points.length
			? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
			: regionShapes.find(({ name }) => name === region)!.bounds;
		// Un peu d'air autour, et jamais trop près : l'endroit se situe encore.
		const [width, height] = [Math.max((right - left) * 1.5, 100), Math.max((bottom - top) * 1.6, 76)];
		return { left: (left + right - width) / 2, top: (top + bottom - height) / 2, width, height };
	});
	/** Taille d'un point : la même à l'écran quel que soit l'agrandissement. */
	const unit = $derived(Math.max(view.width / 390, view.height / 290));
	const byName = $derived(new Map(regions.map((entry) => [entry.name, entry])));
	const isLost = $derived(!!names && !names.some(pointOf));
	const pins = $derived(
		(region && !isLost ? byName.get(region)!.groups : [])
			.flatMap(({ appellations }) => appellations)
			.flatMap(({ name, wines }) => {
				const point = pointOf(name);
				return point ? [{ name, point, isTasted: wines.length > 0, isDimmed: !!names && !names.includes(name) }] : [];
			})
			// Les goûtées se dessinent en dernier : aucune voisine ne les cache.
			.sort((a, b) => Number(b.isDimmed) - Number(a.isDimmed) || Number(a.isTasted) - Number(b.isTasted))
	);
	const hrefOf = (name: RegionName) => `/compte/regions/${regionSlug(name)}`;
	const describe = ({ name, percent, tasted, total }: RegionProgress) => `${name}, ${percent} % des appellations, ${tasted} sur ${total}`;
</script>

<svg
	viewBox="{view.left} {view.top} {view.width} {view.height}"
	class={{ close: region }}
	role={region ? 'img' : 'group'}
	aria-label={region ? `Carte des appellations, ${region}` : 'Carte de ma progression'}
>
	<path class="land" role="presentation" d={landPath} onclick={() => !region && goto('/compte/regions')} />
	{#if !region}
		<!-- Une bordure invisible, dessous, agrandit les petites régions sous le doigt. -->
		{#each regionShapes as { name, path } (name)}
			<path class="touch" role="presentation" d={path} onclick={() => goto(hrefOf(name))} />
		{/each}
	{/if}
	{#each regionShapes as { name, path } (name)}
		{#if region}
			<path class={['region', { other: name !== region }]} d={path} />
		{:else}
			<a href={hrefOf(name)} aria-label={describe(byName.get(name)!)}>
				<path class="region" d={path} style:--shade="{completionShade(byName.get(name)!) * 100}%" />
			</a>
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
	a:focus-visible {
		outline: 0;
	}
	a:focus-visible .region {
		stroke: var(--color-terracotta);
		stroke-width: 4;
		vector-effect: non-scaling-stroke;
	}
	a:active .region {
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
