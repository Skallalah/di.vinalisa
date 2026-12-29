import { booklets } from './booklets.ts';
import type { DrawingName } from '../design/drawings/index.ts';
import { places } from './places.ts';
import type { Grape, Wine } from './wine.ts';

export interface Recommendation {
	wine: Wine;
	/** Où l'acheter. Absent quand la fiche ne le dit pas. */
	foundAt?: string;
	/** Qui l'a soufflée, d'après la « Reco du rat ». */
	signature?: string;
	/** Vrai si la bouteille a sa page dans la collection. */
	isTasted: boolean;
}
export type PriceTier = 'rat' | 'nice' | 'great';

/** Le rat s'arrête à 10 €, c'est la Gazette n° 2 qui le dit. Le palier de 20 € est un choix de l'app. */
export const tierOf = (euros: number): PriceTier => (euros < 10 ? 'rat' : euros < 20 ? 'nice' : 'great');

const blend = (...names: string[]): Grape[] => names.map((name, index) => ({ name, isDominant: index === 0 }));

/** Les fiches « Reco du rat » (Gazette n° 2) et « Recommandations de bouteilles » (charte, stories). */
const cards: readonly Recommendation[] = [
	{
		wine: {
			id: 'vieille-ferme', title: 'La Vieille Ferme', type: 'white', region: 'Rhône', estate: 'La Vieille Ferme', priceEuros: 5.9,
			grapes: blend('Bourboulenc', 'Grenache blanc', 'Roussanne', 'Ugni blanc'), imagePath: '/bottles/vieille-ferme.webp'
		},
		signature: 'Emma', isTasted: false
	},
	{
		wine: {
			id: 'guigal', title: 'Côtes du Rhône', type: 'red', region: 'Rhône', appellation: 'Côtes du Rhône', estate: 'E. Guigal', priceEuros: 9,
			grapes: blend('Syrah'), imagePath: '/bottles/guigal.webp'
		},
		foundAt: 'Franprix, Monoprix', signature: 'Voldemort', isTasted: false
	},
	{
		wine: { id: 'cremant-loire', title: 'Crémant de Loire', type: 'sparkling', region: 'Loire', priceEuros: 9.3, grapes: [], imagePath: '/bottles/cremant-loire.webp' },
		signature: 'Beber', isTasted: false
	},
	{
		wine: {
			id: 'cremant-alsace', title: 'Crémant d’Alsace', type: 'sparkling', region: 'Alsace', priceEuros: 8.3,
			grapes: blend('Riesling', 'Pinot blanc', 'Auxerrois', 'Chardonnay', 'Pinot gris'), imagePath: '/bottles/cremant-alsace.webp'
		},
		signature: 'Vic', isTasted: false
	},
	{
		wine: {
			id: 'pouilly-fuisse', title: 'Pouilly-Fuissé', type: 'white', region: 'Bourgogne', appellation: 'Pouilly-Fuissé', estate: 'Abélanet-Laneyrie',
			vintage: 2022, priceEuros: 26, grapes: blend('Chardonnay'), imagePath: '/bottles/pouilly-fuisse.webp'
		},
		foundAt: 'Internet, salon des vignerons indépendants', isTasted: false
	}
];

/** Les médailles « Mes vins préférés » des carnets, toutes achetées chez Julhès. */
const favorites: readonly Recommendation[] = booklets
	.flatMap(({ wines }) => wines.filter(({ isFavorite }) => isFavorite))
	.map(({ wine }) => ({ wine, foundAt: places[0].name, isTasted: true }));

const priceOf = ({ wine }: Recommendation) => wine.priceEuros ?? 0;
const picks = [...cards, ...favorites].sort((a, b) => priceOf(a) - priceOf(b));

export interface RecommendationShelf {
	tier: PriceTier;
	title: string;
	budget: string;
	drawing?: DrawingName;
	picks: readonly Recommendation[];
}
const shelves: readonly Omit<RecommendationShelf, 'picks'>[] = [
	{ tier: 'rat', title: 'Les bouteilles de rat', budget: 'Moins de 10 €', drawing: 'rat' },
	{ tier: 'nice', title: 'Les bouteilles sympa', budget: 'De 10 à 20 €' },
	{ tier: 'great', title: 'Les très bonnes bouteilles', budget: '20 € et plus' }
];
export const recommendationShelves: readonly RecommendationShelf[] = shelves.map((shelf) => ({
	...shelf,
	picks: picks.filter((pick) => tierOf(priceOf(pick)) === shelf.tier)
}));

/** « La reco du rat », telle que la Gazette n° 2 l'a publiée. */
export const ratPicks: readonly Recommendation[] = cards.filter(({ signature }) => signature);
