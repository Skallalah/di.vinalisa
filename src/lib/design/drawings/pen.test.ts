import { expect, it } from 'vitest';
import { placed } from './pen.ts';

it('un dessin se pose ailleurs, plus petit, sans se déformer', () => {
	expect(placed([['line', 'M10 20h10L4 -6'], ['solid', 'm2 2v4H8V6']], 100, 50, 0.5)).toEqual([['line', 'M105 60h5L102 47'], ['solid', 'm101 51v2H104V53']]);
});
it('un arc garde son inclinaison et ses drapeaux', () => {
	expect(placed([['shape', 'M0 0a26 20 0 0 1 52 0A10 10 30 1 0 4 4z']], 1, 2, 2)).toEqual([['shape', 'M1 2a52 40 0 0 1 104 0A20 20 30 1 0 9 10z']]);
});
