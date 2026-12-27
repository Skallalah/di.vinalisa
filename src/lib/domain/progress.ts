import { appellationKey, normalizeGrape } from './collection.ts';
import { grapes, type GrapeEntry } from './grapes.ts';
import { appellationGroups, regionSlug, winesOf, type AppellationGroup } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import { subRegions } from './sub-regions.ts';
import { regionIgps, tableWine, wineLabel } from './wine-label.ts';
import type { Wine, WineColor } from './wine.ts';

export const regionalTitle = 'Appellations régionales';

/** Une sous-région, ou les appellations qui couvrent toute la région. */
export type GroupProgress = Pick<AppellationGroup, 'appellations' | 'tastedCount' | 'percent'> & { title: string; slug: string };
export type AppellationProgress = GroupProgress['appellations'][number];

export interface RegionProgress {
	name: RegionName;
	/** Appellations goûtées, sur celles que l'app connaît : AOC, IGP et Vin de France. */
	tasted: number;
	total: number;
	percent: number;
	/** Tous les vins de la région, même sans mention connue. */
	wineCount: number;
	groups: readonly GroupProgress[];
}
export interface Progress {
	regions: readonly RegionProgress[];
	tasted: number;
	total: number;
	percent: number;
}

/** Une part entamée ne vaut jamais 0 %, une part incomplète jamais 100 %. */
export function toPercent(part: number, whole: number) {
	if (!part || !whole) return 0;
	return part >= whole ? 100 : Math.min(99, Math.max(1, Math.round((part / whole) * 100)));
}

const toGroup = (title: string, appellations: GroupProgress['appellations']): GroupProgress => {
	const tastedCount = appellations.filter(({ wines }) => wines.length).length;
	return { title, slug: regionSlug(title), appellations, tastedCount, percent: toPercent(tastedCount, appellations.length) };
};

/** Les IGP de la région, puis le Vin de France : chacun vaut une AOC. */
function otherLabels(region: RegionName, wines: readonly Wine[]): AppellationProgress[] {
	const found = new Map<string, { name: string; wines: Wine[] }>(
		regionIgps[region].map((name) => [appellationKey(name), { name: `IGP ${name}`, wines: [] }])
	);
	const table: Wine[] = [];
	for (const wine of winesOf(region, wines)) {
		const label = wineLabel(wine);
		if (label?.kind === 'table') table.push(wine);
		if (label?.kind !== 'igp') continue;
		const key = appellationKey(label.name);
		if (!found.has(key)) found.set(key, { name: `IGP ${label.name}`, wines: [] });
		found.get(key)!.wines.push(wine);
	}
	return [...found.values(), { name: tableWine, wines: table }];
}

/** Les sous-régions d'abord. Ce qui couvre toute la région, ou ne se situe pas, va dans les appellations régionales. */
export function computeRegionProgress(name: RegionName, wines: readonly Wine[]): RegionProgress {
	const known = new Map(
		appellationGroups(name, wines)
			.flatMap(({ appellations }) => appellations)
			.map((appellation) => [appellationKey(appellation.name), appellation])
	);
	const areas = subRegions[name].map((area) =>
		toGroup(
			area.name,
			area.appellations.map((appellation) => {
				const key = appellationKey(appellation);
				const found = known.get(key)?.wines ?? [];
				known.delete(key);
				return { name: appellation, wines: found };
			})
		)
	);
	const groups = [...areas, toGroup(regionalTitle, [...known.values(), ...otherLabels(name, wines)])];
	const tasted = groups.reduce((sum, { tastedCount }) => sum + tastedCount, 0);
	const total = groups.reduce((sum, { appellations }) => sum + appellations.length, 0);
	return { name, tasted, total, percent: toPercent(tasted, total), wineCount: winesOf(name, wines).length, groups };
}

export const appellationSlug = (name: string) => regionSlug(name);
export const findGroup = ({ groups }: RegionProgress, slug: string) => groups.find((group) => group.slug === slug);
export const findAppellation = ({ appellations }: GroupProgress, slug: string) => appellations.find(({ name }) => appellationSlug(name) === slug);

/** Les sous-régions les plus avancées d'abord ; les appellations régionales ferment la marche. */
export const sortGroups = (groups: readonly GroupProgress[]) =>
	groups.toSorted((a, b) => Number(a.title === regionalTitle) - Number(b.title === regionalTitle) || b.percent - a.percent);

/** À quel point j'ai fait le tour du vignoble. Seule une appellation nouvelle fait avancer, jamais une bouteille de plus. */
export function computeProgress(wines: readonly Wine[]): Progress {
	const regions = regionNames.map((name) => computeRegionProgress(name, wines));
	const tasted = regions.reduce((sum, region) => sum + region.tasted, 0);
	const total = regions.reduce((sum, region) => sum + region.total, 0);
	return { regions, tasted, total, percent: toPercent(tasted, total) };
}

/** De 0 à 1. La racine éclaircit moins les débuts : la première appellation se voit déjà. */
export function completionShade({ percent, wineCount }: Pick<RegionProgress, 'percent' | 'wineCount'>) {
	if (!percent) return wineCount ? 0.12 : 0;
	return 0.16 + 0.84 * Math.sqrt(percent / 100);
}

export interface GrapeCount extends GrapeEntry {
	count: number;
}
export interface GrapeProgress {
	/** Les cépages goûtés, le plus servi d'abord. */
	tasted: readonly GrapeCount[];
	others: readonly GrapeCount[];
}

export function grapeProgress(wines: readonly Wine[]): Record<WineColor, GrapeProgress> {
	const counts = new Map<string, number>();
	for (const wine of wines)
		for (const name of new Set(wine.grapes.map((grape) => normalizeGrape(grape.name)))) counts.set(name, (counts.get(name) ?? 0) + 1);
	const ofColor = (color: WineColor) => {
		const entries = grapes.filter((grape) => grape.color === color).map((grape) => ({ ...grape, count: counts.get(grape.name) ?? 0 }));
		return { tasted: entries.filter(({ count }) => count).sort((a, b) => b.count - a.count), others: entries.filter(({ count }) => !count) };
	};
	return { red: ofColor('red'), white: ofColor('white') };
}

/** De 1 à 4 : au-delà de quatre vins, un grain est mûr. */
export const grapeShade = (count: number) => Math.min(4, count);

/** Range les grains en grappe : le moins de rangs possible, chacun décalé d'un demi-grain, une pointe en bas. */
export function berryRows<T>(berries: readonly T[], widest: number): T[][] {
	/** Les rangs du bas vers le haut. */
	const climb = (rows: number[], rest: number, left: number): number[] | undefined => {
		if (!rest) return rows;
		if (!left || rest > left * widest) return;
		const below = rows.at(-1);
		for (const length of below ? [below + 1, below - 1] : [1, 2]) {
			if (length < 1 || length > Math.min(widest, rest)) continue;
			const found = climb([...rows, length], rest - length, left - 1);
			if (found) return found;
		}
	};
	let lengths: number[] | undefined;
	for (let rowCount = 1; !lengths; rowCount++) lengths = climb([], berries.length, rowCount);
	let start = 0;
	return lengths.toReversed().map((length) => berries.slice(start, (start += length)));
}
