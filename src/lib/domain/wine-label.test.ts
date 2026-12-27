import { expect, it } from 'vitest';
import { regionIgps, wineLabel } from './wine-label.ts';

it('reconnaît une AOC, une IGP et un Vin de France, où que ce soit écrit', () => {
	expect(wineLabel({ appellation: 'Chinon' })).toEqual({ kind: 'aoc', name: 'Chinon' });
	expect(wineLabel({ designation: 'IGP Pays d’Hérault' })).toEqual({ kind: 'igp', name: 'Pays d’Hérault' });
	expect(wineLabel({ appellation: 'pays d\'oc igp' })).toEqual({ kind: 'igp', name: 'pays d\'oc' });
	expect(wineLabel({ appellation: 'Côtes de Gascogne' })).toEqual({ kind: 'igp', name: 'Côtes de Gascogne' });
	expect(wineLabel({ appellation: 'vin de france' })).toEqual({ kind: 'table', name: 'Vin de France' });
	expect(wineLabel({})).toBeUndefined();
});
it('chaque IGP n’est rangée que dans une région', () => {
	const all = Object.values(regionIgps).flat();
	expect(all).toHaveLength(68);
	expect(new Set(all).size).toBe(68);
});
