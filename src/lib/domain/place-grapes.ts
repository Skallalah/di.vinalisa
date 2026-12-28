import type { Place, PlaceFacts } from './atlas.ts';
import { normalizeGrape } from './collection.ts';
import { grapes, type GrapeEntry } from './grapes.ts';
import { regionGuides } from './region-guide.ts';
import type { RegionName } from './regions.ts';
import { terroirs } from './terroirs.ts';
import type { Wine, WineColor } from './wine.ts';

export interface PlaceGrape extends GrapeEntry {
	/** Sa part du vignoble, quand elle est publiée. */
	percent?: number;
	/** Mes vins d'ici où il entre. */
	count: number;
}
export interface PlaceGrapes {
	list: readonly PlaceGrape[];
	/** Vrai quand les parts ne comptent que les cépages de cette couleur. */
	isShareOfColor: boolean;
}

const byName = new Map(grapes.map((grape) => [grape.name, grape]));

/** Les cépages d'un lieu, par couleur de raisin, le plus planté d'abord, avec ceux que j'y ai déjà goûtés. */
export function placeGrapes(region: RegionName, place: Place, facts: PlaceFacts, wines: readonly Wine[]): Record<WineColor, PlaceGrapes> {
	const { grapeShares = [], grapes: listed } = regionGuides[region];
	const counts = new Map<string, number>();
	for (const wine of wines) for (const name of new Set(wine.grapes.map((grape) => normalizeGrape(grape.name)))) counts.set(name, (counts.get(name) ?? 0) + 1);
	const percents = new Map(place.kind === 'region' ? grapeShares.flatMap(({ shares }) => shares.map(({ name, percent }) => [name, percent])) : []);
	const names =
		place.kind === 'region'
			? [...percents.keys(), ...listed.flatMap(({ names }) => names), ...Object.values(terroirs[region].grapes).flat(), ...counts.keys()]
			: [...facts.grapes, ...counts.keys()];
	const known = [...new Set(names.map(normalizeGrape))].flatMap((name): PlaceGrape[] => {
		const grape = byName.get(name);
		return grape ? [{ ...grape, percent: percents.get(name), count: counts.get(name) ?? 0 }] : [];
	});
	const ofColor = (color: WineColor): PlaceGrapes => ({
		list: known.filter((grape) => grape.color === color).sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0)),
		isShareOfColor: place.kind === 'region' && grapeShares.some(({ label }) => label)
	});
	return { red: ofColor('red'), white: ofColor('white') };
}
