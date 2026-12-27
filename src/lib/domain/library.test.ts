import { expect, it } from 'vitest';
import { findSection, findSheet, nextSheet, sections, sheets } from './library.ts';

it('chaque fiche a une adresse unique et une source', () => {
	expect(new Set(sheets.map(({ slug }) => slug)).size).toBe(sheets.length);
	for (const sheet of sheets) {
		expect(sheet.source).toBeTruthy();
		expect(sheet.paragraphs.length + Number(!!sheet.exhibit), sheet.slug).toBeGreaterThan(0);
		expect(findSheet(sheet.slug)).toBe(sheet);
	}
	expect(findSection('fun-facts')).toBe(sections[3]);
});
it('on enchaîne les fiches d’une même rubrique, puis on y revient', () => {
	const [first] = sections;
	expect(nextSheet(first.sheets[0].slug)).toBe(first.sheets[1]);
	expect(nextSheet(first.sheets.at(-1)!.slug)).toBeUndefined();
});
it('les rubriques suivent les catégories de la charte, chacune dans son univers', () => {
	expect(sections.map(({ title, universe }) => [title, universe])).toEqual([
		['Apprendre', 'learn'],
		['Déguster', 'taste'],
		['Boire', 'drink'],
		['Fun Facts', 'curiosity']
	]);
	const sectionOf = (slug: string) => sections.find((section) => section.sheets.some((sheet) => sheet.slug === slug))?.title;
	expect(sectionOf('vignoble-francais')).toBe('Apprendre');
	expect(sectionOf('robe-des-rouges')).toBe('Déguster');
	expect(sectionOf('julhes-saint-martin')).toBe('Boire');
	expect(sectionOf('anecdotes')).toBe('Fun Facts');
});
