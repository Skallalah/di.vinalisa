import { expect, it } from 'vitest';
import { aromasOfGrape, describedGrapes, markersOf } from './grape-aromas.ts';
import { grapes } from './grapes.ts';

it('chaque arôme attendu peut se noter dans un vin de cette couleur', () => {
	for (const name of describedGrapes) expect(grapes.map((grape) => grape.name)).toContain(name);
	for (const { name, color } of grapes.filter((grape) => describedGrapes.includes(grape.name))) expect(aromasOfGrape(name, color).length, name).toBeGreaterThan(0);
});
it('nos infographies passent avant les autres sources', () => {
	expect(aromasOfGrape('Chardonnay', 'white', 'Languedoc-Roussillon')).toEqual(['ananas', 'melon', 'mangue', 'vanille']);
	expect(aromasOfGrape('Chardonnay', 'white', 'Jura')).toContain('noisette');
});
it('les marqueurs suivent les cépages les plus plantés, et se colorent quand je les ai notés', () => {
	const note = { color: 'red' as const, aromas: ['violette', 'cuir'], customAromas: ['Encre'] };
	const markers = markersOf([{ name: 'Merlot', percent: 65 }, { name: 'Cabernet franc', percent: 10 }], 'red', [note]);
	expect(markers[0]).toEqual({ id: 'mure', label: 'Mûre', isNoted: false });
	expect(markers.filter(({ isNoted }) => isNoted).map(({ label }) => label)).toEqual(['Violette', 'Cuir', 'Encre']);
});
it('une note de blanc ne colore pas les rouges ; un cépage inconnu n’annonce rien', () => {
	const note = { color: 'white' as const, aromas: ['rose'], customAromas: [] };
	expect(markersOf([{ name: 'Cinsault' }], 'red', [note]).every(({ isNoted }) => !isNoted)).toBe(true);
	expect(markersOf([{ name: 'Prunelard' }], 'red', [])).toEqual([]);
});
