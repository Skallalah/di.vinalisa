import { normalizeRegion } from './collection.ts';
import { findWine } from './tasted-wines.ts';
import type { Wine, WineType } from './wine.ts';

export interface ServedWine {
	wine: Wine;
	/** Médaille « Mes vins préférés de la dégustation ». */
	isFavorite: boolean;
}
export interface Photo {
	src: string;
	alt: string;
	width: number;
	height: number;
}
/** Le carnet d'une dégustation Di.Vinalisa. */
export interface Booklet {
	/** Numéro du carnet et de la dégustation racontée. */
	number: number;
	date: string;
	guestCount: number;
	/** Les prénoms publiés. Le carnet n'en cite pas toujours autant que de convives. */
	participants: readonly string[];
	/** La participation de chacun. */
	shareEuros: number;
	/** Les bouteilles de la soirée, photographiées ensemble. Le carnet n° 2 n'en a pas. */
	photo?: string;
	/** Dans l'ordre de service. */
	wines: readonly ServedWine[];
	regions: readonly string[];
	/** Les meilleures bouteilles : l'escalier du carnet, de la plus haute à la plus basse. */
	best: readonly Wine[];
	/** Faux quand le carnet cite ses préférées sans les classer. */
	isRanked: boolean;
	gallery: readonly Photo[];
}

function createBooklet(
	booklet: Pick<Booklet, 'number' | 'date' | 'guestCount' | 'participants' | 'photo'>,
	order: readonly string[],
	favorites: readonly string[],
	ranking: readonly string[] | undefined,
	gallery: readonly Photo[]
): Booklet {
	const wines = order.map((id) => ({ wine: findWine(id)!, isFavorite: favorites.includes(id) }));
	const regions = [...new Set(wines.flatMap(({ wine: { region } }) => (region ? [normalizeRegion(region)] : [])))];
	return { ...booklet, shareEuros: 15, wines, regions, best: (ranking ?? favorites).map((id) => findWine(id)!), isRanked: !!ranking, gallery };
}
const portrait = (name: string, alt: string, width = 900, height = 1200): Photo => ({ src: `/gazette/photos/${name}.webp`, alt, width, height });
const landscape = (name: string, alt: string): Photo => portrait(name, alt, 1200, 900);

export const booklets: readonly Booklet[] = [
	createBooklet(
		{ number: 3, date: 'Décembre 2026', guestCount: 7, participants: ['Edwige', 'Ambre', 'Paul', 'Aymeric', 'Victoire', 'Thomas', 'Kieren'], photo: '/gazette/degustation-3.jpg' },
		['arbois', 'cheverny', 'brunes', 'bandol'],
		['arbois', 'bandol'],
		['brunes', 'bandol', 'arbois'],
		[
			portrait('degustation-3-1', 'Les convives réunis autour de la table basse'),
			landscape('degustation-3-2', 'La tablée qui déguste, vue de haut'),
			landscape('degustation-3-3', 'La table vue de haut, charcuterie et fromages'),
			portrait('degustation-3-4', 'Les bouteilles emballées pour la dégustation à l’aveugle'),
			portrait('degustation-3-5', 'Les convives remplissent leur fiche'),
			landscape('degustation-3-6', 'Un verre de rouge devant une bouteille emballée'),
			{ src: '/gazette/degustation-3.jpg', alt: 'Les bouteilles de la soirée, côte à côte', width: 1400, height: 1050 }
		]
	),
	createBooklet(
		{ number: 2, date: 'Avril 2026', guestCount: 9, participants: ['Victoire', 'Anne-Victoire', 'Paul', 'Aymeric', 'Myriam', 'Lenny', 'Kieren'] },
		['eichberg', 'blanc-bec', 'gardien', 'creisses', 'regnaudot', 'petit-sauvage', 'gouyats'],
		['eichberg', 'creisses', 'gouyats'],
		['creisses', 'gouyats', 'eichberg'],
		[
			portrait('degustation-2-1', 'Les convives assis en cercle dans le salon'),
			portrait('degustation-2-2', 'Deux convives penchés sur leurs fiches de dégustation')
		]
	),
	createBooklet(
		{
			number: 1, date: 'Janvier 2025', guestCount: 10, photo: '/gazette/degustation-1.jpg',
			participants: ['Augustin', 'Mathilde', 'Edwige', 'Ambre', 'Paul', 'Victoire', 'Samuel', 'Juliette', 'Kenza']
		},
		['villargeau', 'vire', 'breitenberg', 'chezeaux', 'rasteau', 'paleine'],
		['vire', 'rasteau'],
		undefined,
		[
			portrait('degustation-1-1', 'Les convives réunis autour de la table, verre à la main'),
			portrait('degustation-1-2', 'La planche de charcuterie et de fromages devant les bouteilles', 857, 1143),
			portrait('degustation-1-3', 'Trois convives, un verre à la main'),
			portrait('degustation-1-4', 'Un fou rire pendant la dégustation', 857, 1143),
			portrait('degustation-1-5', 'Trois convives près de la fenêtre'),
			portrait('degustation-1-6', 'Cinq convives sur le canapé'),
			{ src: '/gazette/degustation-1.jpg', alt: 'Les bouteilles de la soirée, côte à côte', width: 1100, height: 1061 }
		]
	)
];

export const findBooklet = (number: string) => booklets.find((booklet) => String(booklet.number) === number);

const plurals: readonly [WineType, string][] = [['white', 'blancs'], ['red', 'rouges'], ['sparkling', 'effervescents']];

/** Les pages du carnet : les vins qui se suivent avant puis à partir du premier rouge. */
export function wineGroups({ wines }: Booklet) {
	const firstRed = wines.findIndex(({ wine }) => wine.type === 'red');
	return [wines.slice(0, firstRed), wines.slice(firstRed)].map((group) => ({
		title: `Les ${plurals.filter(([type]) => group.some(({ wine }) => wine.type === type)).map(([, name]) => name).join(' et ')}`,
		wines: group
	}));
}
