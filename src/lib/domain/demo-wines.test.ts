import { expect, test } from 'vitest';
import { demoWines, findWine } from './demo-wines.ts';

test('les quatre vins du V17 sont marqués comme démonstration', () => {
	expect(demoWines.map((wine) => wine.id)).toEqual(['arbois', 'cheverny', 'brunes', 'bandol']);
	expect(demoWines.every((wine) => wine.isDemo)).toBe(true);
});

test('chaque vin a exactement un cépage dominant', () => {
	for (const wine of demoWines) expect(wine.grapes.filter((grape) => grape.isDominant)).toHaveLength(1);
});

test('un vin se retrouve par son identifiant', () => {
	expect(findWine('cheverny')?.grapes).toEqual([
		{ name: 'Sauvignon', percentage: 80, isDominant: true },
		{ name: 'Chardonnay', percentage: 20, isDominant: false }
	]);
	expect(findWine('inconnu')).toBeUndefined();
});
