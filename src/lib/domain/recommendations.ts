import { booklets } from './booklets.ts';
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
/** Le budget d'une bouteille, en étincelles. Zéro : c'est le rat. */
export type Sparkles = 0 | 1 | 2 | 3;

export const sparklesOf = (euros: number): Sparkles => (euros < 10 ? 0 : euros < 20 ? 1 : euros <= 100 ? 2 : 3);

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

/** Les médailles « Mes vins préférés » des carnets. */
const favorites: readonly Recommendation[] = booklets
	.flatMap(({ wines }) => wines.filter(({ isFavorite }) => isFavorite))
	.map(({ wine }) => ({ wine, isTasted: true }));

const priceOf = ({ wine }: Recommendation) => wine.priceEuros ?? 0;
/** Ici, la bouteille parle seule : qui l'a soufflée et où l'acheter restent dans la Gazette. */
const picks: readonly Recommendation[] = [...cards, ...favorites].map(({ wine, isTasted }) => ({ wine, isTasted })).sort((a, b) => priceOf(a) - priceOf(b));

export interface RecommendationShelf {
	sparkles: Sparkles;
	budget: string;
	picks: readonly Recommendation[];
}
const budgets: readonly string[] = ['Moins de 10\u00a0€', 'De 10 à 20\u00a0€', 'De 20 à 100\u00a0€', 'Plus de 100\u00a0€'];
export const recommendationShelves: readonly RecommendationShelf[] = ([0, 1, 2, 3] as const).map((sparkles) => ({
	sparkles,
	budget: budgets[sparkles],
	picks: picks.filter((pick) => sparklesOf(priceOf(pick)) === sparkles)
}));

/** « La reco du rat », telle que la Gazette n° 2 l'a publiée. */
export const ratPicks: readonly Recommendation[] = cards.filter(({ signature }) => signature);
