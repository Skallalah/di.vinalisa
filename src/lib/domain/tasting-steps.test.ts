import { expect, it } from 'vitest';
import { stepsAt } from './tasting-steps.ts';

it('en soirée, la fiche finit par les paris au lieu de l’étiquette', () => {
	expect(stepsAt('/deguster/robe').at(-1)!.path).toBe('/deguster/vin');
	expect(stepsAt('/deguster/robe').map(({ label }) => label)).toEqual(['La robe', 'La structure', 'La longueur', 'Les arômes', 'Mon avis']);
	expect(stepsAt('/soiree/robe').map(({ path }) => path)).toEqual([
		'/soiree/robe', '/soiree/bouche', '/soiree/longueur', '/soiree/aromes', '/soiree/paris'
	]);
});
