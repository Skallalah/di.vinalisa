import { expect, it } from 'vitest';
import { findPerson, people, searchPeople } from './friends.ts';

it('les personnes de l’app sont celles du fil, une seule fois chacune', () => {
	expect(people.map(({ name }) => name)).toEqual(['Camille R.', 'Hugo T.', 'Inès B.', 'Jules M.', 'Manon L.']);
});
it('un ami porte ses actus, celles où il est invité, et les vins qu’il a goûtés', () => {
	const hugo = findPerson('hugo-t')!;
	expect(hugo.activities.map(({ id }) => id)).toEqual(['soiree-loire', 'hugo-bandol', 'soiree-aveugle']);
	expect(hugo.wines.map(({ id }) => id)).toContain('bandol');
	expect(new Set(hugo.wines).size).toBe(hugo.wines.length);
	expect(findPerson('personne')).toBeUndefined();
});
it('on cherche une personne par son nom, sans accent ni majuscule', () => {
	expect(searchPeople('ines').map(({ name }) => name)).toEqual(['Inès B.']);
	expect(searchPeople('  M').map(({ name }) => name)).toEqual(['Jules M.', 'Manon L.']);
	expect(searchPeople('')).toEqual(people);
	expect(searchPeople('zz')).toEqual([]);
});
