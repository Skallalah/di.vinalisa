import { expect, it } from 'vitest';
import { findSheet, nextSheet, sections, sheets } from './library.ts';

it('chaque fiche a une adresse unique et une source', () => {
	expect(new Set(sheets.map(({ slug }) => slug)).size).toBe(sheets.length);
	for (const sheet of sheets) {
		expect(sheet.source).toBeTruthy();
		expect(sheet.paragraphs.length).toBeGreaterThan(0);
		expect(findSheet(sheet.slug)).toBe(sheet);
	}
	expect(sections.map(({ title }) => title)).toEqual(['Définir', 'Déguster', 'Découvrir']);
});
it('on enchaîne les fiches jusqu’à la dernière', () => {
	expect(nextSheet(sheets[0].slug)).toBe(sheets[1]);
	expect(nextSheet(sheets.at(-1)!.slug)).toBeUndefined();
});
