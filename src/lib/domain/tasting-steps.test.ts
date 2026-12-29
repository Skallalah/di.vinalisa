import { expect, it } from 'vitest';
import { resumePath, stepsAt } from './tasting-steps.ts';

it('en soirée, la fiche finit par les paris au lieu de l’étiquette', () => {
	expect(stepsAt('/deguster/robe').at(-1)!.path).toBe('/deguster/vin');
	expect(stepsAt('/deguster/robe').map(({ label }) => label)).toEqual(['La robe', 'La structure', 'La longueur', 'Les arômes', 'Mon avis']);
	expect(stepsAt('/soiree/robe').map(({ path }) => path)).toEqual([
		'/soiree/robe', '/soiree/bouche', '/soiree/longueur', '/soiree/aromes', '/soiree/paris'
	]);
});

it('reprend à la dernière étape ouverte, ou au début si on ne la connaît pas', () => {
	expect(resumePath('/deguster', '/deguster/aromes')).toBe('/deguster/aromes');
	expect(resumePath('/deguster', null)).toBe('/deguster/robe');
	expect(resumePath('/deguster', '/soiree/robe')).toBe('/deguster/robe');
	expect(resumePath('/deguster', 'https://ailleurs.fr')).toBe('/deguster/robe');
	expect(resumePath('/soiree', '/soiree/paris')).toBe('/soiree/paris');
	expect(resumePath('/soiree', null)).toBe('/soiree');
});
