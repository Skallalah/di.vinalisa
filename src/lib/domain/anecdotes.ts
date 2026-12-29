import type { DrawingName } from '../design/drawings/index.ts';

export type PortraitName = 'philippe-le-hardi' | 'henri-iv' | 'dom-perignon' | 'napoleon' | 'alexandre-ii';

/** Les infographies « Anecdotes » de Di.Vinalisa. Les mots entre ** sont en gras, comme sur les originales. */
export const anecdotes: readonly { date: string; title: string; portrait: PortraitName; text: string }[] = [
	{
		date: '1395', title: 'Philippe le Hardi et son vil gamay', portrait: 'philippe-le-hardi',
		text: '**Philippe le Hardi**, duc de Bourgogne, interdit la culture du « **vil gamay** » en Bourgogne au profit du pinot noir, estimant que ce cépage grossier nuisait à la qualité des vins de son duché.'
	},
	{
		date: '1553', title: 'Henri IV, ambassadeur du Jurançon', portrait: 'henri-iv',
		text: 'À la naissance d’**Henri IV**, son grand-père Henri d’Albret lui fait goûter quelques gouttes de **Jurançon**, convaincu de renforcer ainsi sa santé. Ce rituel singulier, entre superstition et tradition béarnaise, marquera les débuts de la **réputation épicurienne** du roi.'
	},
	{
		date: 'Fin 17e', title: 'Dom Pérignon : le moine qui voulait chasser les bulles !', portrait: 'dom-perignon',
		text: 'Contrairement à la légende, **Dom Pérignon n’a pas inventé le champagne** ! Il cherchait même à **éviter les bulles**, considérées à l’époque comme un défaut ! Son génie : avoir perfectionné les **techniques d’assemblage** et la **vinification**.'
	},
	{
		date: '1801', title: 'Napoléon, jamais sans son Chambertin !', portrait: 'napoleon',
		text: '**Napoléon** ne partait jamais en campagne militaire sans son **Chambertin**, qu’il buvait chaque jour… coupé à l’eau ! Même après la campagne d’Égypte, des bouteilles étaient revenues intactes, preuve du potentiel de garde de ce vin !'
	},
	{
		date: '1876', title: 'Une bouteille en cristal pour le souverain !', portrait: 'alexandre-ii',
		text: 'La maison **Louis Roederer** crée spécialement pour le tsar **Alexandre II** une bouteille de champagne en cristal translucide et à fond plat, conçue pour prévenir tout risque d’empoisonnement ou de dissimulation d’explosif.'
	}
];

/** Ce que montre le haut de l'infographie. */
export type FactPicture =
	| { kind: 'bars'; unit: string; bars: readonly { name: string; value: number }[] }
	| { kind: 'drawing'; drawing: DrawingName; title: string; word: string }
	| { kind: 'shares'; rows: readonly { count: number; percent: number }[] };

/** Les infographies « Savoir inutile ». */
export const uselessFacts: readonly { picture: FactPicture; text: string }[] = [
	{
		picture: {
			kind: 'bars', unit: 'En millions d’hectolitres par an',
			bars: [{ name: 'Italie', value: 48 }, { name: 'France', value: 44 }, { name: 'Espagne', value: 39 }]
		},
		text: 'L’**Italie**, la **France** et l’**Espagne** représentent **50 %** de la production mondiale de vin !'
	},
	{
		picture: { kind: 'drawing', drawing: 'italie', title: 'L’Italie, championne de la diversité !', word: 'Italie' },
		text: 'L’**Italie** détient le record mondial de diversité viticole. C’est pas moins de **400 cépages** que l’on peut retrouver à travers le pays !'
	},
	{
		picture: { kind: 'drawing', drawing: 'richesse', title: 'From rags to riches', word: 'Côte-Rôtie' },
		text: 'Dans les **années 1950**, le vignoble de **Côte-Rôtie**, situé au nord de la vallée du Rhône, ne valait presque rien. Aujourd’hui, le prix d’un hectare dépasse le **million d’euros**.'
	},
	{
		picture: { kind: 'shares', rows: [{ count: 13, percent: 35 }, { count: 33, percent: 50 }] },
		text: 'Dans le monde, on compte plus de **10 000 cépages**, mais seulement **1 300** sont utilisés pour produire du vin. **13 cépages couvrent 35 %** des surfaces plantées, et **33 en représentent la moitié**.'
	}
];
