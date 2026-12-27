import { describe, expect, it } from 'vitest';
import { completeDraft, mergeNotes, noteToDraft, noteToWine, parsePrice, parseVintage, readPriceRange } from './notebook.ts';
import { palateAxes } from './palate.ts';
import { changeColor, createDraft, type TastingNoteDraft } from './tasting-note.ts';

const draft = (patch: Partial<TastingNoteDraft> = {}) => ({ ...createDraft('red', 'n1', '2026-12-26'), ...patch });

describe('enregistrer une fiche', () => {
	it('exige une note, et rien d’autre', () => {
		expect(completeDraft(draft(), 'x')).toBeNull();
		expect(completeDraft(draft({ rating: 4 }), 'x')).toMatchObject({ id: 'n1', rating: 4, savedAt: 'x' });
	});
	it('nomme un vin sans identité et le laisse sans région', () => {
		const wine = noteToWine(completeDraft(draft({ rating: 3 }), 'x')!);
		expect(wine).toMatchObject({ id: 'n1', title: 'Vin rouge', type: 'red', grapes: [] });
		expect(wine.region).toBeUndefined();
	});
	it('reprend l’identité saisie, nettoyée', () => {
		const identity = {
			region: 'Loire', appellation: ' Chinon ', estate: 'La Marinière',
			grape: 'Cabernet franc, Grolleau', vintage: '2022', price: '8,90', photo: '', comment: ''
		};
		expect(noteToWine(completeDraft(draft({ rating: 3, identity }), 'x')!)).toMatchObject({
			title: 'Chinon', region: 'Loire', appellation: 'Chinon', estate: 'La Marinière', vintage: 2022, priceEuros: 8.9,
			grapes: [{ name: 'Cabernet franc', isDominant: true }, { name: 'Grolleau', isDominant: false }]
		});
	});
	it('peut se rouvrir pour être modifiée', () => {
		const original = draft({ rating: 5, aromas: ['violette'] });
		expect(noteToDraft(completeDraft(original, 'x')!)).toEqual(original);
	});
});

describe('saisies libres', () => {
	it('lit un prix français et refuse le reste', () => {
		expect(['8,90', '12.5 €', '20'].map(parsePrice)).toEqual([8.9, 12.5, 20]);
		expect(['', 'gratuit', '-4', '1e9'].map(parsePrice)).toEqual(Array(4).fill(undefined));
	});
	it('range un prix dans sa fourchette, choisie ou lue dans un ancien prix exact', () => {
		expect(['under-10', '10-to-50', 'over-50'].map(readPriceRange)).toEqual(['under-10', '10-to-50', 'over-50']);
		expect(['8,90', '10', '50', '50,5', '', 'gratuit'].map(readPriceRange)).toEqual(['under-10', '10-to-50', '10-to-50', 'over-50', undefined, undefined]);
		const wine = noteToWine(completeDraft(draft({ rating: 3, identity: { ...draft().identity, price: '10-to-50' } }), 'x')!);
		expect(wine).toMatchObject({ priceRange: '10-to-50' });
		expect(wine.priceEuros).toBeUndefined();
	});
	it('ne garde que les millésimes plausibles', () => {
		expect(['2022', ' 1961 '].map(parseVintage)).toEqual([2022, 1961]);
		expect(['', '22', '3022', '20x2'].map(parseVintage)).toEqual(Array(4).fill(undefined));
	});
});

describe('profil en bouche', () => {
	it('n’a pas de tanins pour un blanc', () => {
		expect(palateAxes('red').map((axis) => axis.key)).toContain('tannins');
		expect(palateAxes('white').map((axis) => axis.key)).not.toContain('tannins');
	});
	it('garde les saisies quand on change la couleur', () => {
		const changed = changeColor(draft({ aromas: ['violette'], rating: 4 }), 'white');
		expect(changed).toMatchObject({ color: 'white', aromas: ['violette'], rating: 4 });
	});
});

it('réunit les fiches de deux onglets en gardant la version la plus récente', () => {
	const at = (id: string, savedAt: string) => ({ ...createDraft('red', id, savedAt), rating: 3 as const, savedAt });
	const merged = mergeNotes([at('a', '2026-01-01'), at('b', '2026-01-05')], [at('a', '2026-01-03'), at('c', '2026-01-02')]);
	expect(merged.map(({ id, savedAt }) => [id, savedAt])).toEqual([['b', '2026-01-05'], ['a', '2026-01-03'], ['c', '2026-01-02']]);
});
