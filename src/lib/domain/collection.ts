import { regionNames } from './regions.ts';
import type { Wine, WineType } from './wine.ts';

export type Grouping = 'region' | 'grape';

export interface WineGroup {
	name: string;
	/** Faux pour le groupe des vins dont on ignore la région ou le cépage. */
	isKnown: boolean;
	wines: readonly Wine[];
	stats: Record<WineType, number>;
}

const toKey = (text: string) =>
	text.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[\s-]+/g, ' ');

const byKey = (names: readonly string[], aliases: Record<string, string>) =>
	new Map([...names.map((name) => [toKey(name), name] as const), ...Object.entries(aliases)]);

const regionsByKey = byKey(regionNames, {
	'val de loire': 'Loire',
	bordeaux: 'Bordelais',
	'vallee du rhone': 'Rhône',
	languedoc: 'Languedoc-Roussillon',
	perigord: 'Sud-Ouest'
});
const grapesByKey = byKey(['Sauvignon blanc', 'Chenin blanc', 'Cabernet Sauvignon', 'Cabernet Cortis', 'Mourvèdre'], {
	sauvignon: 'Sauvignon blanc',
	chenin: 'Chenin blanc',
	'grenache noir': 'Grenache',
	'pinot meunier': 'Meunier',
	rolle: 'Vermentino',
	vermentinu: 'Vermentino',
	niellucciu: 'Nielluccio',
	sciaccarellu: 'Sciaccarello',
	'pineau d’aunis': 'Pineau d’Aunis',
	'melon de bourgogne': 'Melon de Bourgogne',
	'len de l’el': 'Len de l’el'
});
const appellationAliases: Record<string, string> = { 'vin de corse': 'corse' };

/** Une AOC s'écrit avec ou sans tirets, accents et majuscules : sa clé reste la même. */
export function appellationKey(name: string) {
	const key = toKey(name).replace(/[^a-z0-9]+/g, ' ').trim();
	return appellationAliases[key] ?? key;
}

export const normalizeRegion = (name: string) => regionsByKey.get(toKey(name)) ?? name.trim();

export function normalizeGrape(name: string) {
	const text = name.trim().toLowerCase();
	return grapesByKey.get(toKey(name)) ?? text.charAt(0).toUpperCase() + text.slice(1);
}

const unknownNames: Record<Grouping, string> = { region: 'Région à confirmer', grape: 'Cépage à préciser' };

const namesOf = (wine: Wine, grouping: Grouping) =>
	grouping === 'region'
		? wine.region ? [normalizeRegion(wine.region)] : []
		: [...new Set(wine.grapes.map((grape) => normalizeGrape(grape.name)))];

/** Un assemblage apparaît sous chacun de ses cépages : la somme des groupes dépasse alors le nombre de vins. */
export function groupWines(wines: readonly Wine[], grouping: Grouping): WineGroup[] {
	const groups = new Map<string, Wine[]>();
	const unknown: Wine[] = [];
	for (const wine of wines) {
		const names = namesOf(wine, grouping);
		if (!names.length) unknown.push(wine);
		for (const name of names) groups.set(name, [...(groups.get(name) ?? []), wine]);
	}
	const toGroup = (name: string, wines: readonly Wine[], isKnown: boolean): WineGroup => {
		const stats = { red: 0, white: 0, sparkling: 0 };
		for (const { type } of wines) stats[type]++;
		return { name, isKnown, wines, stats };
	};
	const known = [...groups]
		.sort(([a], [b]) => a.localeCompare(b, 'fr'))
		.map(([name, wines]) => toGroup(name, wines, true));
	return unknown.length ? [...known, toGroup(unknownNames[grouping], unknown, false)] : known;
}
