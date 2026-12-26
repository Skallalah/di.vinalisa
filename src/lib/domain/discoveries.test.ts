import { expect, it } from 'vitest';
import { bottleFormats, countDiscoveries, findFormat } from './discoveries.ts';
import { tastedWines } from './tasted-wines.ts';
import { createDraft } from './tasting-note.ts';

it('compte chaque découverte une seule fois', () => {
	const once = countDiscoveries(tastedWines, []);
	expect(once).toMatchObject({ regions: 8, grapes: 11, appellations: 10, aromas: 0, robes: 0, total: 29 });
	expect(countDiscoveries([...tastedWines, ...tastedWines], [])).toEqual(once);
});
it('un arôme écrit à la main ne fait pas monter', () => {
	const note = { ...createDraft('red', 'a', ''), rating: 3 as const, savedAt: '', aromas: ['rose'], customAromas: ['Miel', 'Cuir'] };
	expect(countDiscoveries([], [note])).toMatchObject({ aromas: 1, robes: 1, total: 2 });
});
it('le format grandit avec les découvertes', () => {
	expect(findFormat(0)).toMatchObject({ current: { name: 'Demie' }, next: { name: 'Bouteille' }, progress: 0 });
	expect(findFormat(29)).toMatchObject({ current: { name: 'Magnum' }, next: { name: 'Jéroboam' }, remaining: 16 });
	expect(findFormat(9999)).toMatchObject({ current: { name: 'Nabuchodonosor' }, next: undefined, remaining: 0, progress: 1 });
	expect(bottleFormats.map(({ from }) => from)).toEqual(bottleFormats.map(({ from }) => from).toSorted((a, b) => a - b));
});
