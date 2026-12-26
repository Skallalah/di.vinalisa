import type { Wine } from './wine.ts';

/** Vins du prototype V17. Un assemblage sans pourcentages est dominé par son premier cépage cité. */
export const demoWines: readonly Wine[] = [
	{
		id: 'arbois',
		title: 'Arbois',
		color: 'white',
		region: 'Jura',
		appellation: 'Arbois',
		estate: 'Fumey Chatelain',
		winemaker: 'Marin Fumey',
		vintage: 2024,
		grapes: [{ name: 'Chardonnay', isDominant: true }],
		priceEuros: 19.2,
		imagePath: '/bottles/arbois.webp',
		isDemo: true
	},
	{
		id: 'cheverny',
		title: 'Cheverny',
		color: 'white',
		region: 'Loire',
		appellation: 'Cheverny',
		estate: 'Domaine Le Portail',
		winemaker: 'Delphine et Damine Cadoux',
		vintage: 2025,
		grapes: [
			{ name: 'Sauvignon', percentage: 80, isDominant: true },
			{ name: 'Chardonnay', percentage: 20, isDominant: false }
		],
		priceEuros: 8.9,
		imagePath: '/bottles/cheverny.webp',
		isDemo: true
	},
	{
		id: 'brunes',
		title: 'Les Brunes',
		color: 'red',
		region: 'Languedoc-Roussillon',
		appellation: 'Pays d’Hérault',
		estate: 'Les Creisses',
		winemaker: 'Philippe Chesnelong',
		vintage: 2023,
		grapes: [
			{ name: 'Cabernet Sauvignon', isDominant: true },
			{ name: 'Syrah', isDominant: false }
		],
		priceEuros: 39.9,
		imagePath: '/bottles/brunes.webp',
		isDemo: true
	},
	{
		id: 'bandol',
		title: 'Bandol',
		color: 'red',
		region: 'Provence',
		appellation: 'Bandol',
		estate: 'Les Terres Promises',
		winemaker: 'Jean-Christophe Comor',
		vintage: 2020,
		grapes: [
			{ name: 'Mourvèdre', isDominant: true },
			{ name: 'Grenache', percentage: 5, isDominant: false }
		],
		priceEuros: 28,
		imagePath: '/bottles/bandol.webp',
		isDemo: true
	}
];

export function findWine(id: string): Wine | undefined {
	return demoWines.find((wine) => wine.id === id);
}
