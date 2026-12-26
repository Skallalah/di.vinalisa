import { expect, it } from 'vitest';
import { computeBadges } from './badges.ts';
import type { Wine } from './wine.ts';

const wine = (patch: Partial<Wine>): Wine => ({ id: String(Math.random()), title: 'x', type: 'red', grapes: [], ...patch });
const progressOf = (id: string, wines: Wine[]) => computeBadges(wines).find((badge) => badge.id === id)!;

it('compte chaque région une fois et ignore les régions inconnues', () => {
	const wines = [wine({ region: 'Loire' }), wine({ region: 'Loire' }), wine({ region: 'Jura' }), wine({})];
	expect(progressOf('regions', wines)).toMatchObject({ count: 2, goal: 3, isEarned: false });
	expect(progressOf('regions', [...wines, wine({ region: 'Alsace' })]).isEarned).toBe(true);
});
it('demande deux millésimes différents d’une même appellation', () => {
	const chinon = { appellation: 'Chinon', vintage: 2022 };
	expect(progressOf('vintages', [wine(chinon), wine(chinon), wine({ appellation: 'Bandol', vintage: 2020 })])).toMatchObject({ count: 1, isEarned: false });
	expect(progressOf('vintages', [wine(chinon), wine({ ...chinon, vintage: 2023 })])).toMatchObject({ count: 2, isEarned: true });
	expect(progressOf('vintages', []).count).toBe(0);
});
it('ne récompense jamais la quantité', () => {
	expect(computeBadges(Array.from({ length: 50 }, () => wine({ region: 'Loire' }))).some((badge) => badge.isEarned)).toBe(false);
});
