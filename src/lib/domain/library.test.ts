import { drawings } from '../design/drawings/index.ts';
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { aromaDrawings } from '../design/aroma-drawings.ts';
import { allAromas } from './aromas.ts';
import { appellationSystem, cruLevels, findSection, findSheet, grapeProfiles, sections, sheets, sheetsOf, winemaking } from './library.ts';

it('chaque fiche a une adresse unique et un contenu', () => {
	expect(new Set(sheets.map(({ slug }) => slug)).size).toBe(sheets.length);
	for (const sheet of sheets) {
		expect(sheet.paragraphs.length + Number(!!sheet.exhibit), sheet.slug).toBeGreaterThan(0);
		expect(findSheet(sheet.slug)).toBe(sheet);
	}
	expect(findSection('fun-facts')).toBe(sections[3]);
});
it('les rubriques suivent les catégories de la charte, chacune dans son univers', () => {
	expect(sections.map(({ title, universe }) => [title, universe])).toEqual([
		['Apprendre', 'learn'],
		['Déguster', 'taste'],
		['Boire', 'drink'],
		['Fun Facts', 'curiosity']
	]);
});
it('Apprendre se lit en trois parties : définir, produire, découvrir le vignoble', () => {
	const [learn, taste, drink, facts] = sections;
	expect(learn.parts.map(({ title, sheets }) => [title, sheets.map(({ slug }) => slug)])).toEqual([
		['Définir un vin', ['cepage', 'region-viticole', 'domaine', 'aoc', 'cru', 'bouteille', 'bouchon']],
		['Produire un vin', ['vinification']],
		['Découvrir le vignoble français', ['vignoble-francais', 'cepages-les-plus-plantes', 'dates-cles']]
	]);
	expect(sheetsOf(taste).map(({ slug }) => slug)).toEqual(['observer-la-robe', 'gouter-le-vin', 'sentir-les-aromes']);
	expect(sheetsOf(drink).map(({ slug }) => slug)).toEqual(['trouver-une-bouteille', 'nouveaux-lieux']);
	expect(sheetsOf(facts).map(({ slug }) => slug)).toEqual(['anecdotes', 'savoirs-inutiles']);
});
it('chaque fiche d’Apprendre, de Boire et des Fun Facts porte son dessin', () => {
	const names = [sections[0], sections[2], sections[3]].flatMap(sheetsOf).map(({ drawing }) => drawing);
	for (const name of names) expect(name && drawings[name], name).toBeTruthy();
});
it('chaque arôme de l’app a son dessin', () => {
	const ids = [
		...allAromas.map(({ id }) => id),
		...Object.values(grapeProfiles).flatMap(({ climates }) => climates.flatMap(({ aromas }) => aromas.map(({ id }) => id)))
	];
	for (const id of ids) expect(aromaDrawings, id).toHaveProperty(id);
});
it('les trois vinifications ont autant d’étapes : on compare les couleurs à la même étape', () => {
	const scenes = Object.fromEntries(Object.entries(winemaking).map(([style, { steps }]) => [style, steps.map(({ scene }) => scene)]));
	expect(scenes).toEqual({
		red: ['harvest', 'crush', 'macerate', 'press', 'age', 'filter', 'bottle'],
		white: ['harvest', 'press', 'settle', 'ferment', 'age', 'filter', 'bottle'],
		rose: ['harvest', 'crush', 'press', 'ferment', 'age', 'filter', 'bottle']
	});
});
it('chaque texte à mots gras ferme ses étoiles', () => {
	const texts = [...sheets.flatMap(({ paragraphs }) => paragraphs), appellationSystem.text, ...appellationSystem.duties, ...cruLevels.map(({ text }) => text)];
	for (const text of texts) expect(text.split('**').length % 2, text).toBe(1);
});
it('le rosé se fait de deux façons, au choix', () => {
	const choices = winemaking.rose.steps.flatMap(({ choices = [] }) => choices.map(({ result }) => result));
	expect(choices).toEqual(['Rosé de pressurage direct', 'Rosé de saignée']);
});
