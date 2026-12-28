import { expect, it } from 'vitest';
import { aromasOfGrape, markersOf } from './grape-aromas.ts';

it('les arômes attendus viennent de nos infographies, et de nulle part ailleurs', () => {
	expect(aromasOfGrape('Chardonnay', 'white', 'Languedoc-Roussillon')).toEqual(['ananas', 'melon', 'mangue', 'vanille']);
	expect(aromasOfGrape('Pinot noir', 'red', 'Alsace')).toEqual(['framboise', 'fraise', 'cerise', 'rose', 'cassis']);
	expect(aromasOfGrape('Chardonnay', 'white', 'Jura')).toEqual([]);
	expect(aromasOfGrape('Merlot', 'red', 'Bordelais')).toEqual([]);
});
it('un marqueur se colore quand je l’ai noté ; un arôme inattendu s’ajoute', () => {
	const note = { color: 'red' as const, aromas: ['violette', 'cuir'], customAromas: ['Encre'] };
	const markers = markersOf([{ name: 'Pinot noir', percent: 40 }], 'red', [note], 'Bourgogne');
	expect(markers[0]).toEqual({ id: 'framboise', label: 'Framboise', isNoted: false });
	expect(markers.filter(({ isNoted }) => isNoted).map(({ label }) => label)).toEqual(['Violette', 'Cuir', 'Encre']);
});
it('une note de blanc ne colore pas les rouges ; sans infographie ni note, aucun marqueur', () => {
	const note = { color: 'white' as const, aromas: ['rose'], customAromas: [] };
	expect(markersOf([{ name: 'Pinot noir' }], 'red', [note], 'Alsace').every(({ isNoted }) => !isNoted)).toBe(true);
	expect(markersOf([{ name: 'Merlot' }], 'red', [], 'Bordelais')).toEqual([]);
});
