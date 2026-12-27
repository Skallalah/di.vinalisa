import { normalizeGrape } from './collection.ts';
import { grapeProfiles, type GrapeProfile } from './library.ts';
import { regionGuides, regionSlug } from './region-guide.ts';
import { regionNames, type RegionName } from './regions.ts';
import { terroirs } from './terroirs.ts';
import type { WineColor } from './wine.ts';

export interface GrapeEntry {
	slug: string;
	name: string;
	color: WineColor;
	/** Son portrait. Absent : aucune infographie ne le décrit encore. */
	profile?: GrapeProfile;
}

/** Des cépages cités par les carnets et les classements, mais absents des listes par région. */
const cited: Record<WineColor, readonly string[]> = {
	red: ['Cabernet Cortis', 'Tempranillo'],
	white: ['Airen', 'Trebbiano toscano']
};

function collectGrapes(): GrapeEntry[] {
	const colors = new Map<string, WineColor>();
	for (const color of ['red', 'white'] as const)
		for (const name of [...cited[color], ...Object.values(terroirs).flatMap(({ grapes }) => grapes[color])])
			colors.set(normalizeGrape(name), color);
	return [...colors]
		.map(([name, color]) => ({ slug: regionSlug(name), name, color, profile: grapeProfiles[name] }))
		.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

/** Tous les cépages de l'app. Les noms viennent des listes par région. */
export const grapes: readonly GrapeEntry[] = collectGrapes();
export const findGrape = (slug: string) => grapes.find((grape) => grape.slug === slug);

/** Les régions dont la fiche cite ce cépage, la plus grande part d'abord. */
export function regionsGrowing(grape: string): { region: RegionName; percent?: number }[] {
	return regionNames
		.flatMap((region): { region: RegionName; percent?: number }[] => {
			const { grapes, grapeShares = [] } = regionGuides[region];
			const share = grapeShares.flatMap(({ shares }) => shares).find(({ name }) => name === grape);
			if (share) return [{ region, percent: share.percent }];
			return grapes.some(({ names }) => names.includes(grape)) ? [{ region }] : [];
		})
		.sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0));
}
