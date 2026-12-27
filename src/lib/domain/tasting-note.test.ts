import { expect, test } from 'vitest';
import { addCustomAroma, changeColor, createDraft, removeCustomAroma, updateRobe } from './tasting-note.ts';

const at = '2026-12-26T20:00:00.000Z';

test('un brouillon part d’une robe neutre propre à sa couleur', () => {
	expect(createDraft('red', 'n1', at)).toMatchObject({
		id: 'n1', color: 'red', startedAt: at,
		robe: { hue: 'grenat', intensity: 3, clarity: 4, viscosity: 3 }
	});
	expect(createDraft('white', 'n1', at).robe.hue).toBe('jaune-pale');
});

test('changer de couleur remplace la teinte et garde les autres réglages', () => {
	const red = updateRobe(createDraft('red', 'n1', at), { hue: 'tuile', intensity: 5 });
	const white = changeColor(red, 'white');
	expect(white.color).toBe('white');
	expect(white.robe).toEqual({ hue: 'jaune-pale', intensity: 5, clarity: 4, viscosity: 3 });
});

test('choisir la même couleur garde la teinte', () => {
	const red = updateRobe(createDraft('red', 'n1', at), { hue: 'tuile' });
	expect(changeColor(red, 'red').robe.hue).toBe('tuile');
});

test('les transitions ne modifient pas le brouillon reçu', () => {
	const draft = createDraft('red', 'n1', at);
	const before = structuredClone(draft);
	updateRobe(draft, { hue: 'rubis', intensity: 1 });
	changeColor(draft, 'white');
	expect(draft).toEqual(before);
});

test('un arôme écrit à la main s’ajoute une seule fois et se retire', () => {
	const draft = createDraft('red', 'n1', at);
	const added = ['  goudron ', 'Goudron', '', 'encre'].reduce(addCustomAroma, draft);
	expect(added.customAromas).toEqual(['Goudron', 'Encre']);
	expect(removeCustomAroma(added, 'Goudron').customAromas).toEqual(['Encre']);
	expect(addCustomAroma(draft, 'violette')).toMatchObject({ aromas: ['violette'], customAromas: [] });
	// Un arôme rangé chez les blancs reste le même arôme sur un rouge.
	expect(addCustomAroma(draft, 'litchi')).toMatchObject({ aromas: ['litchi'], customAromas: [] });
});
