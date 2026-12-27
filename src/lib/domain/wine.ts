/** Couleur d'une robe : c'est elle qui décide des teintes et des sensations proposées. */
export type WineColor = 'red' | 'white';
export type WineType = WineColor | 'sparkling';

/** Ce que coûte la bouteille, à la louche. */
export type PriceRange = 'under-10' | '10-to-50' | 'over-50';

export interface Grape {
	name: string;
	percentage?: number;
	isDominant: boolean;
}

/** Une donnée inconnue est absente, jamais vide. */
export interface Wine {
	id: string;
	title: string;
	type: WineType;
	region?: string;
	appellation?: string;
	/** Mention hors AOC : IGP, Vin de France. */
	designation?: string;
	estate?: string;
	winemaker?: string;
	vintage?: number;
	grapes: Grape[];
	priceEuros?: number;
	/** Quand on ne connaît que la fourchette. */
	priceRange?: PriceRange;
	imagePath?: string;
	/** Doute sur une information, à montrer tel quel. */
	sourceNote?: string;
	/** Numéro de la dégustation Di.Vinalisa où il a été servi. */
	session?: 1 | 2 | 3;
}
