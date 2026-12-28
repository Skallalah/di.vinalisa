import { appellationLists, appellationsOf, type Appellation, type Area, type Atlas } from './atlas.ts';
import { cruGroups, parentsOf, type CruGroup } from './cru-ranks.ts';

export interface TreeRow {
	entry: Appellation;
	crus: readonly CruGroup[];
}
export interface TreeList {
	title: string;
	rows: readonly TreeRow[];
}
/** Une AOC et ses crus, rangés du plus large au plus précis. */
export interface Vineyard {
	lists: readonly TreeList[];
	/** Le numéro que la carte donne à une AOC ou à un cru. */
	numbers: ReadonlyMap<Appellation, number>;
}

/**
 * La hiérarchie d'un lieu : les AOC régionales, les AOC sous-régionales, puis les AOC plus précises, chacune avec ses crus.
 * Un cru n'est jamais une ligne à part : il se range dans son AOC.
 * `opensWithRegional` : la page d'une sous-région rappelle d'abord les AOC de toute la région.
 */
export function vineyardOf(atlas: Atlas, area?: Area, opensWithRegional = false): Vineyard {
	const lists = appellationLists(atlas, area);
	const numbered = lists.find(({ isNumbered }) => isNumbered)?.entries ?? [];
	const listed = lists.flatMap(({ entries }) => entries);
	/** L'AOC d'un cru, même quand elle déborde de la sous-région : Alsace Grand Cru, pour les crus du Haut-Rhin. */
	const parents = listed.flatMap((entry) => parentsOf(atlas, entry));
	const regional = opensWithRegional ? atlas.appellations.filter(({ level }) => level === 'regional') : [];
	const rows = [...new Set([...regional, ...listed.filter((entry) => !parentsOf(atlas, entry).length), ...parents])];
	const of = (title: string, keeps: (entry: Appellation) => boolean): TreeList => ({
		title,
		rows: rows.filter(keeps).map((entry) => ({ entry, crus: cruGroups(atlas, entry, area?.slug) }))
	});
	return {
		numbers: new Map(numbered.map((entry, index) => [entry, index + 1])),
		lists: [
			of('AOC régionales', ({ level }) => level === 'regional'),
			of('AOC sous-régionales', ({ level }) => level === 'area'),
			of('AOC locales', ({ level }) => level !== 'regional' && level !== 'area')
		].filter((list) => list.rows.length)
	};
}

/** Combien d'AOC compte une sous-région. Zéro : elle n'en a pas à elle, ou seulement des crus. */
export const countAppellations = (atlas: Atlas, area: Area) => appellationsOf(atlas, area).filter(({ within }) => !within).length;
