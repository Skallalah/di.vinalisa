import { expect, it } from 'vitest';
import { aromaDrawings } from '../design/aroma-drawings.ts';
import { aromaFrames } from '../design/aroma-frames.ts';
import { aromaFamiliesOf, earlyAromas, findAroma, findAromas, otherAromas } from './aromas.ts';

const labels = (color: 'red' | 'white') => aromaFamiliesOf(color).map(({ label }) => label);
const ids = (color: 'red' | 'white') => aromaFamiliesOf(color).flatMap(({ aromas }) => aromas.map(({ id }) => id));

it('peu de catégories, les mêmes d’une couleur à l’autre', () => {
	const shared = ['Fruits', 'Fleurs', 'Végétal', 'Épices et bois', 'Grillé et gourmand', 'Minéral'];
	expect(labels('red')).toEqual([...shared, 'Animal']);
	expect(labels('white')).toEqual(shared);
});
it('les fruits se suivent par parenté : frais, puis secs et cuits', () => {
	const fruits = (color: 'red' | 'white') => aromaFamiliesOf(color)[0].aromas.map(({ id }) => id);
	expect(fruits('red').slice(0, 7)).toEqual(['cerise', 'framboise', 'fraise', 'groseille', 'cassis', 'mure', 'myrtille']);
	expect(fruits('white').slice(0, 5)).toEqual(['citron', 'orange', 'pamplemousse', 'mandarine', 'agrumes-confits']);
	expect(fruits('red').at(-1)).toBe('pruneau');
	expect(fruits('white').at(-1)).toBe('datte');
});
it('dans une même catégorie, chaque couleur a ses arômes', () => {
	expect(ids('red')).toContain('pivoine');
	expect(ids('white')).not.toContain('pivoine');
	expect(ids('white')).toContain('acacia');
	for (const color of ['red', 'white'] as const) expect(ids(color)).toEqual(expect.arrayContaining(['rose', 'poivre', 'amande']));
});
it('aucune catégorie vide, aucun arôme en double, chacun a son dessin', () => {
	for (const color of ['red', 'white'] as const) {
		expect(new Set(ids(color)).size).toBe(ids(color).length);
		expect(ids(color).length).toBeGreaterThan(45);
		for (const { aromas } of aromaFamiliesOf(color)) expect(aromas.length).toBeGreaterThan(1);
		for (const id of ids(color)) expect(aromaDrawings, id).toHaveProperty(id);
	}
	expect(Object.keys(aromaFrames).toSorted()).toEqual(Object.keys(aromaDrawings).toSorted());
});
it('les arômes des anciennes fiches se lisent encore', () => {
	for (const { id, label } of earlyAromas) expect(findAroma(id)).toMatchObject({ label });
	expect(findAromas(['fruits-rouges', 'inconnu', 'cerise']).map(({ id }) => id)).toEqual(['fruits-rouges', 'cerise']);
});
it('sait lesquels ne se rangent pas dans les catégories du vin', () => {
	expect(otherAromas(['cerise', 'fruits-rouges', 'litchi'], 'red').map(({ id }) => id)).toEqual(['fruits-rouges', 'litchi']);
});
