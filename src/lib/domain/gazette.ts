import { normalizeRegion } from './collection.ts';
import { findWine } from './tasted-wines.ts';
import type { Wine, WineType } from './wine.ts';

export interface ServedWine {
	wine: Wine;
	/** Médaille « Mes vins préférés de la dégustation ». */
	isFavorite: boolean;
}
export interface GazetteIssue {
	/** Numéro du carnet et de la dégustation racontée. */
	number: number;
	date: string;
	guestCount: number;
	/** La participation de chacun. */
	shareEuros: number;
	/** Les bouteilles de la soirée, photographiées ensemble. Le carnet n° 2 n'en a pas. */
	photo?: string;
	/** Dans l'ordre de service. */
	wines: readonly ServedWine[];
	regions: readonly string[];
}

function createIssue(
	issue: Pick<GazetteIssue, 'number' | 'date' | 'guestCount' | 'photo'>,
	order: readonly string[],
	favorites: readonly string[]
): GazetteIssue {
	const wines = order.map((id) => ({ wine: findWine(id)!, isFavorite: favorites.includes(id) }));
	const regions = [...new Set(wines.flatMap(({ wine: { region } }) => (region ? [normalizeRegion(region)] : [])))];
	return { ...issue, shareEuros: 15, wines, regions };
}

/** Les trois carnets de dégustation, sans les prénoms ni les photos des convives. */
export const issues: readonly GazetteIssue[] = [
	createIssue(
		{ number: 3, date: 'Décembre 2026', guestCount: 7, photo: '/gazette/degustation-3.jpg' },
		['arbois', 'cheverny', 'brunes', 'bandol'],
		['arbois', 'bandol']
	),
	createIssue(
		{ number: 2, date: 'Avril 2026', guestCount: 9 },
		['eichberg', 'blanc-bec', 'gardien', 'creisses', 'regnaudot', 'petit-sauvage', 'gouyats'],
		['eichberg', 'creisses', 'gouyats']
	),
	createIssue(
		{ number: 1, date: 'Janvier 2025', guestCount: 10, photo: '/gazette/degustation-1.jpg' },
		['villargeau', 'vire', 'breitenberg', 'chezeaux', 'rasteau', 'paleine'],
		['vire', 'rasteau']
	)
];

export const findIssue = (number: string) => issues.find((issue) => String(issue.number) === number);

const plurals: readonly [WineType, string][] = [['white', 'blancs'], ['red', 'rouges'], ['sparkling', 'effervescents']];

/** Les pages du carnet : les vins qui se suivent avant puis à partir du premier rouge. */
export function wineGroups({ wines }: GazetteIssue) {
	const firstRed = wines.findIndex(({ wine }) => wine.type === 'red');
	return [wines.slice(0, firstRed), wines.slice(firstRed)].map((group) => ({
		title: `Les ${plurals.filter(([type]) => group.some(({ wine }) => wine.type === type)).map(([, name]) => name).join(' et ')}`,
		wines: group
	}));
}

/** L'esprit de ces soirées, d'après l'édition de Noël. */
export const concept = [
	{ title: 'Des cercles qui se mélangent', text: 'Des groupes variés à chaque fois, pour que chacun fasse de nouvelles rencontres.' },
	{ title: '15 € chacun', text: 'De bons vins, choisis chez un caviste indépendant du quartier, avec des fromages et des charcuteries de qualité.' },
	{ title: 'Une bouteille après l’autre', text: 'Des blancs aux rouges, avec une rapide présentation de chaque vin.' },
	{ title: 'Sans trop formaliser', text: 'L’objectif est de profiter ensemble, sans passer la soirée dans l’analyse.' }
] as const;

/** Le caviste des trois dégustations. */
export const wineShop = {
	name: 'Julhès Saint-Martin',
	address: '59 rue du Faubourg Saint-Martin, 75010 Paris',
	photo: '/gazette/julhes.jpg',
	hours: [
		{ days: 'Lundi au jeudi', slots: ['11:00 à 14:30', '15:00 à 20:30'] },
		{ days: 'Vendredi et samedi', slots: ['10:00 à 14:30', '15:00 à 20:30'] },
		{ days: 'Dimanche', slots: ['10:30 à 14:30', '15:00 à 20:30'] }
	]
} as const;
