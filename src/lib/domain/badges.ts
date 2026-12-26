import type { Wine } from './wine.ts';

export interface Badge {
	id: 'regions' | 'vintages';
	title: string;
	description: string;
	count: number;
	goal: number;
	isEarned: boolean;
}

/** Les badges récompensent la découverte, jamais la quantité. */
export function computeBadges(wines: readonly Wine[]): Badge[] {
	const regions = new Set(wines.map((wine) => wine.region).filter(Boolean));
	const vintages = new Map<string, Set<number>>();
	for (const { appellation, vintage } of wines) {
		if (!appellation || !vintage) continue;
		vintages.set(appellation, (vintages.get(appellation) ?? new Set()).add(vintage));
	}
	const mostVintages = Math.max(0, ...[...vintages.values()].map((years) => years.size));
	return [
		{
			id: 'regions',
			title: 'Trois régions',
			description: 'Goûter des vins de trois régions différentes.',
			count: regions.size,
			goal: 3,
			isEarned: regions.size >= 3
		},
		{
			id: 'vintages',
			title: 'Deux millésimes',
			description: 'Goûter la même appellation dans deux millésimes.',
			count: mostVintages,
			goal: 2,
			isEarned: mostVintages >= 2
		}
	];
}
