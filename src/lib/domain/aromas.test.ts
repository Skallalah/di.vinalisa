import { expect, it } from 'vitest';
import { aromaDrawings } from '../design/aroma-drawings.ts';
import { aromaFrames } from '../design/aroma-frames.ts';
import { aromaBasics, aromaFamiliesOf, findAroma, findAromas, otherAromas } from './aromas.ts';

const labels = (color: 'red' | 'white') => aromaFamiliesOf(color).map(({ label }) => label);
const ids = (color: 'red' | 'white') => aromaFamiliesOf(color).flatMap(({ aromas }) => aromas.map(({ id }) => id));

it('un rouge et un blanc n’ont pas les mêmes catégories', () => {
	expect(labels('red')).toEqual(expect.arrayContaining(['Fruits rouges', 'Fruits noirs', 'Animal']));
	expect(labels('white')).toEqual(expect.arrayContaining(['Agrumes', 'Fruits exotiques', 'Gourmandises']));
	expect(labels('white')).not.toContain('Fruits rouges');
	expect(labels('red')).not.toContain('Agrumes');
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
	for (const { aromas } of aromaBasics) for (const { id, label } of aromas) expect(findAroma(id)).toMatchObject({ label });
	expect(findAromas(['fruits-rouges', 'inconnu', 'cerise']).map(({ id }) => id)).toEqual(['fruits-rouges', 'cerise']);
});
it('sait lesquels ne se rangent pas dans les catégories du vin', () => {
	expect(otherAromas(['cerise', 'fruits-rouges', 'litchi'], 'red').map(({ id }) => id)).toEqual(['fruits-rouges', 'litchi']);
});
