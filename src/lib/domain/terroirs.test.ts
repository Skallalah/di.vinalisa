import { expect, it } from 'vitest';
import { regionNames } from './regions.ts';
import { tastedWines } from './tasted-wines.ts';
import { suggestAppellations, suggestGrapes, terroirs } from './terroirs.ts';

const flat = (groups: { options: readonly string[] }[]) => groups.flatMap((group) => group.options);

it('propose les appellations de la région choisie, toutes sinon', () => {
	expect(flat(suggestAppellations('Loire'))).toContain('Chinon');
	expect(flat(suggestAppellations('Loire'))).not.toContain('Bandol');
	expect(suggestAppellations('').map((group) => group.label)).toEqual([...regionNames, 'IGP et Vin de France']);
	expect(flat(suggestAppellations('Languedoc-Roussillon'))).toEqual(expect.arrayContaining(['Vin de France', 'IGP Pays d’Oc']));
	expect(flat(suggestAppellations('Loire'))).not.toContain('IGP Pays d’Oc');
});
it('propose d’abord les cépages de la couleur du vin', () => {
	const [first, second] = suggestGrapes('Bourgogne', 'white');
	expect(first.options[0]).toBe('Chardonnay');
	expect(second.options).toContain('Pinot noir');
	expect(flat(suggestGrapes('Alsace', 'white'))).not.toContain('Syrah');
});
it('sans région, chaque cépage est proposé une seule fois', () => {
	const grapes = flat(suggestGrapes('', 'red'));
	expect(new Set(grapes).size).toBe(grapes.length);
});
it('ne répète rien et couvre les douze régions', () => {
	expect(Object.keys(terroirs).toSorted()).toEqual([...regionNames].toSorted());
	for (const { appellations } of Object.values(terroirs)) expect(new Set(appellations).size).toBe(appellations.length);
	expect(tastedWines.length).toBe(17);
});
