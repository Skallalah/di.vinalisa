import { normalizeGrape } from './collection.ts';
import { grapes, type GrapeEntry } from './grapes.ts';
import { appellationGroups, winesOf, type AppellationGroup } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import type { Wine, WineColor } from './wine.ts';

/** Une sous-région, ou la région entière quand elle n'en a pas. */
export interface GroupProgress extends AppellationGroup {
	region: RegionName;
	title: string;
}
export interface RegionProgress {
	name: RegionName;
	/** AOC goûtées, sur celles que l'app connaît. */
	tasted: number;
	total: number;
	percent: number;
	/** Tous les vins de la région, même hors AOC. */
	wineCount: number;
	groups: readonly GroupProgress[];
}
export interface Progress {
	regions: readonly RegionProgress[];
	tasted: number;
	total: number;
	percent: number;
	/** Les sous-régions entamées, la plus avancée d'abord. */
	startedGroups: readonly GroupProgress[];
}

/** Une part entamée ne vaut jamais 0 %, une part incomplète jamais 100 %. */
export function toPercent(part: number, whole: number) {
	if (!part || !whole) return 0;
	return part >= whole ? 100 : Math.min(99, Math.max(1, Math.round((part / whole) * 100)));
}

/** « Touraine » se suffit ; « AOC régionale » a besoin de sa région. */
const titleOf = (region: RegionName, area?: string) => {
	if (!area) return region;
	return /^(AOC|Crus|Toute|Autres)/.test(area) ? `${region}, ${area.replace(/^[TC]|^Au/, (start) => start.toLowerCase())}` : area;
};

export function computeRegionProgress(name: RegionName, wines: readonly Wine[]): RegionProgress {
	const groups = appellationGroups(name, wines).map((group) => ({
		...group,
		percent: toPercent(group.tastedCount, group.appellations.length),
		region: name,
		title: titleOf(name, group.area)
	}));
	const tasted = groups.reduce((sum, { tastedCount }) => sum + tastedCount, 0);
	const total = groups.reduce((sum, { appellations }) => sum + appellations.length, 0);
	return { name, tasted, total, percent: toPercent(tasted, total), wineCount: winesOf(name, wines).length, groups };
}

/** À quel point j'ai fait le tour du vignoble. Seule une AOC nouvelle fait avancer, jamais une bouteille de plus. */
export function computeProgress(wines: readonly Wine[]): Progress {
	const regions = regionNames.map((name) => computeRegionProgress(name, wines));
	const tasted = regions.reduce((sum, region) => sum + region.tasted, 0);
	const total = regions.reduce((sum, region) => sum + region.total, 0);
	const startedGroups = regions
		.flatMap(({ groups }) => groups)
		.filter(({ tastedCount }) => tastedCount)
		.sort((a, b) => b.percent - a.percent || b.tastedCount - a.tastedCount);
	return { regions, tasted, total, percent: toPercent(tasted, total), startedGroups };
}

/** De 0 à 1. La racine éclaircit moins les débuts : la première AOC se voit déjà. */
export function completionShade({ percent, wineCount }: Pick<RegionProgress, 'percent' | 'wineCount'>) {
	if (!percent) return wineCount ? 0.12 : 0;
	return 0.16 + 0.84 * Math.sqrt(percent / 100);
}

/** Ce qui se termine le plus vite : le groupe entamé auquel il manque le moins d'AOC. */
export function findNearestGoal({ startedGroups }: Progress) {
	const [goal] = startedGroups
		.filter(({ percent }) => percent < 100)
		.map((group) => ({ ...group, missing: group.appellations.filter(({ wines }) => !wines.length).map(({ name }) => name) }))
		.sort((a, b) => a.missing.length - b.missing.length || b.percent - a.percent);
	return goal as (typeof goal) | undefined;
}

export interface GrapeCount extends GrapeEntry {
	count: number;
}

/** Tous les cépages de l'app par couleur, les plus goûtés d'abord. */
export function grapeProgress(wines: readonly Wine[]): Record<WineColor, { grapes: readonly GrapeCount[]; tasted: number }> {
	const counts = new Map<string, number>();
	for (const wine of wines)
		for (const name of new Set(wine.grapes.map((grape) => normalizeGrape(grape.name)))) counts.set(name, (counts.get(name) ?? 0) + 1);
	const ofColor = (color: WineColor) => {
		const entries = grapes
			.filter((grape) => grape.color === color)
			.map((grape) => ({ ...grape, count: counts.get(grape.name) ?? 0 }))
			.sort((a, b) => b.count - a.count);
		return { grapes: entries, tasted: entries.filter(({ count }) => count).length };
	};
	return { red: ofColor('red'), white: ofColor('white') };
}

/** Range des baies en grappe : des rangs serrés en haut, une pointe en bas. */
export function berryRows<T>(berries: readonly T[], widest = 7): T[][] {
	let tip = 1;
	while (tip < widest && ((tip + 1) * (tip + 2)) / 2 <= berries.length) tip++;
	const lengths = Array.from({ length: tip }, (_, index) => tip - index);
	let rest = berries.length - (tip * (tip + 1)) / 2;
	while (rest > 0) {
		const length = Math.min(rest, lengths[0] === tip && tip > 1 ? tip - 1 : tip);
		lengths.unshift(length);
		rest -= length;
	}
	let start = 0;
	return lengths.map((length) => berries.slice(start, (start += length)));
}
