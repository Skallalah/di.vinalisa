import { expect, it } from 'vitest';
import { findFriend, friends } from './friends.ts';

it('mes amis sont ceux du fil, une seule fois chacun', () => {
	expect(friends.map(({ name }) => name)).toEqual(['Camille R.', 'Hugo T.', 'Inès B.', 'Jules M.', 'Manon L.']);
});
it('un ami porte ses actus, celles où il est invité, et les vins qu’il a goûtés', () => {
	const hugo = findFriend('hugo-t')!;
	expect(hugo.activities.map(({ id }) => id)).toEqual(['soiree-loire', 'hugo-bandol', 'soiree-aveugle']);
	expect(hugo.wines.map(({ id }) => id)).toContain('bandol');
	expect(new Set(hugo.wines).size).toBe(hugo.wines.length);
	expect(findFriend('personne')).toBeUndefined();
});
