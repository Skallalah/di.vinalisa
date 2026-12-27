import { expect, it } from 'vitest';
import { findSection, findSheet, nextSheet, sections, sheets } from './library.ts';

it('chaque fiche a une adresse unique et une source', () => {
	expect(new Set(sheets.map(({ slug }) => slug)).size).toBe(sheets.length);
	for (const sheet of sheets) {
		expect(sheet.source).toBeTruthy();
		expect(sheet.paragraphs.length + Number(!!sheet.exhibit), sheet.slug).toBeGreaterThan(0);
		expect(findSheet(sheet.slug)).toBe(sheet);
	}
	expect(sections.map(({ title }) => title)).toEqual(['Définir', 'Déguster', 'Découvrir']);
	expect(findSection('decouvrir')).toBe(sections[2]);
});
it('on enchaîne les fiches d’une même rubrique, puis on y revient', () => {
	const [first] = sections;
	expect(nextSheet(first.sheets[0].slug)).toBe(first.sheets[1]);
	expect(nextSheet(first.sheets.at(-1)!.slug)).toBeUndefined();
});
