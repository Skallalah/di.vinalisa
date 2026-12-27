import type { Wine } from './wine.ts';

/**
 * Les vins des trois dégustations Di.Vinalisa, d'après la Gazette.
 * Un assemblage sans pourcentages est dominé par son premier cépage cité.
 */
export const tastedWines: readonly Wine[] = [
	{
		id: 'breitenberg',
		title: 'Breitenberg',
		type: 'white',
		region: 'Alsace',
		appellation: 'Alsace',
		estate: 'Domaine Léon Boesch',
		vintage: 2020,
		grapes: [{ name: 'Riesling', isDominant: true }],
		priceEuros: 17,
		imagePath: '/bottles/breitenberg.webp',
		session: 1
	},
	{
		id: 'villargeau',
		title: 'Coteaux du Giennois',
		type: 'white',
		region: 'Loire',
		appellation: 'Coteaux du Giennois',
		estate: 'Domaine de Villargeau',
		grapes: [{ name: 'Sauvignon blanc', isDominant: true }],
		priceEuros: 11,
		imagePath: '/bottles/villargeau.webp',
		session: 1
	},
	{
		id: 'vire',
		title: 'Viré-Clessé',
		type: 'white',
		region: 'Bourgogne',
		appellation: 'Viré-Clessé',
		estate: 'Domaine Michel',
		vintage: 2022,
		grapes: [{ name: 'Chardonnay', isDominant: true }],
		priceEuros: 20,
		imagePath: '/bottles/vire-clesse.webp',
		session: 1
	},
	{
		id: 'chezeaux',
		title: 'Bourgogne',
		type: 'red',
		region: 'Bourgogne',
		appellation: 'Bourgogne',
		estate: 'Jérôme Chezeaux',
		vintage: 2022,
		grapes: [{ name: 'Pinot noir', isDominant: true }],
		priceEuros: 20,
		imagePath: '/bottles/chezeaux.webp',
		session: 1
	},
	{
		id: 'rasteau',
		title: 'Rasteau',
		type: 'red',
		region: 'Rhône',
		appellation: 'Rasteau',
		estate: 'Domaine Fond Croze',
		vintage: 2021,
		grapes: [
			{ name: 'Syrah', isDominant: true },
			{ name: 'Grenache', isDominant: false }
		],
		priceEuros: 16,
		imagePath: '/bottles/rasteau.webp',
		session: 1
	},
	{
		id: 'paleine',
		title: 'Crémant',
		type: 'sparkling',
		region: 'Loire',
		estate: 'Domaine de La Paleine',
		grapes: [
			{ name: 'Chardonnay', isDominant: true },
			{ name: 'Chenin blanc', isDominant: false }
		],
		priceEuros: 12.25,
		imagePath: '/bottles/paleine.webp',
		session: 1
	},
	{
		id: 'eichberg',
		title: 'Eichberg',
		type: 'white',
		region: 'Alsace',
		appellation: 'Alsace Grand Cru',
		estate: 'Domaine Paul Gaschy',
		vintage: 2025,
		grapes: [{ name: 'Riesling', isDominant: true }],
		priceEuros: 29,
		imagePath: '/bottles/eichberg.webp',
		session: 2
	},
	{
		id: 'blanc-bec',
		title: 'Blanc Bec',
		type: 'white',
		region: 'Loire',
		appellation: 'Chinon',
		estate: 'La Marinière',
		vintage: 2022,
		grapes: [{ name: 'Chenin blanc', isDominant: true }],
		priceEuros: 15.5,
		imagePath: '/bottles/blanc-bec.webp',
		session: 2
	},
	{
		id: 'gardien',
		title: 'Gardien des bulles',
		type: 'sparkling',
		region: 'Loire',
		estate: 'Les Athlètes du Vin',
		grapes: [{ name: 'Chenin blanc', isDominant: true }],
		priceEuros: 11.9,
		imagePath: '/bottles/gardien.webp',
		session: 2
	},
	{
		id: 'creisses',
		title: 'Les Creisses',
		type: 'red',
		region: 'Languedoc-Roussillon',
		estate: 'Les Creisses',
		vintage: 2024,
		grapes: [
			{ name: 'Syrah', isDominant: true },
			{ name: 'Cabernet Sauvignon', isDominant: false },
			{ name: 'Grenache', isDominant: false }
		],
		priceEuros: 19.9,
		imagePath: '/bottles/creisses.webp',
		session: 2
	},
	{
		id: 'regnaudot',
		title: 'Bourgogne',
		type: 'red',
		region: 'Bourgogne',
		appellation: 'Bourgogne',
		estate: 'J.C. Regnaudot & Fils',
		vintage: 2024,
		grapes: [{ name: 'Pinot noir', isDominant: true }],
		priceEuros: 14.9,
		imagePath: '/bottles/regnaudot.webp',
		session: 2
	},
	{
		id: 'petit-sauvage',
		title: 'Petit Sauvage',
		type: 'red',
		region: 'Sud-Ouest',
		designation: 'Vin de France',
		estate: 'Pierre & Antonin',
		vintage: 2024,
		grapes: [{ name: 'Cabernet Cortis', isDominant: true }],
		priceEuros: 11,
		imagePath: '/bottles/petit-sauvage.webp',
		sourceNote: 'Fiche : Périgord (Sud-Ouest). Récapitulatif : Languedoc-Roussillon.',
		session: 2
	},
	{
		id: 'gouyats',
		title: 'Les Gouyats',
		type: 'red',
		designation: 'Vin de France',
		estate: 'Famille Dubard',
		vintage: 2024,
		grapes: [{ name: 'Merlot', isDominant: true }],
		priceEuros: 6.9,
		imagePath: '/bottles/gouyats.webp',
		sourceNote: 'Région à confirmer : Bordelais dans le récapitulatif, Languedoc dans la fiche.',
		session: 2
	},
	{
		id: 'arbois',
		title: 'Arbois',
		type: 'white',
		region: 'Jura',
		appellation: 'Arbois',
		estate: 'Fumey Chatelain',
		winemaker: 'Marin Fumey',
		vintage: 2024,
		grapes: [{ name: 'Chardonnay', isDominant: true }],
		priceEuros: 19.2,
		imagePath: '/bottles/arbois.webp',
		session: 3
	},
	{
		id: 'cheverny',
		title: 'Cheverny',
		type: 'white',
		region: 'Loire',
		appellation: 'Cheverny',
		estate: 'Domaine Le Portail',
		winemaker: 'Delphine et Damine Cadoux',
		vintage: 2025,
		grapes: [
			{ name: 'Sauvignon blanc', percentage: 80, isDominant: true },
			{ name: 'Chardonnay', percentage: 20, isDominant: false }
		],
		priceEuros: 8.9,
		imagePath: '/bottles/cheverny.webp',
		session: 3
	},
	{
		id: 'brunes',
		title: 'Les Brunes',
		type: 'red',
		region: 'Languedoc-Roussillon',
		designation: 'IGP Pays d’Hérault',
		estate: 'Les Creisses',
		winemaker: 'Philippe Chesnelong',
		vintage: 2023,
		grapes: [
			{ name: 'Cabernet Sauvignon', isDominant: true },
			{ name: 'Syrah', isDominant: false }
		],
		priceEuros: 39.9,
		imagePath: '/bottles/brunes.webp',
		session: 3
	},
	{
		id: 'bandol',
		title: 'Bandol',
		type: 'red',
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
		session: 3
	}
];

export const findWine = (id: string) => tastedWines.find((wine) => wine.id === id);
