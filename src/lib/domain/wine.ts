export type WineColor = 'red' | 'white';

export interface Grape {
	name: string;
	percentage?: number;
	isDominant: boolean;
}

export interface Wine {
	id: string;
	title: string;
	color: WineColor;
	region: string;
	appellation: string;
	estate: string;
	winemaker?: string;
	vintage: number;
	grapes: Grape[];
	priceEuros?: number;
	imagePath: string;
	isDemo: boolean;
}
