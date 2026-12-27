import { expect, it } from 'vitest';
import { findMagazine, magazines } from './magazines.ts';

it('deux numéros, le plus récent d’abord', () => {
	expect(magazines.map(({ number, date, title }) => [number, date, title])).toEqual([[2, 'Mars 2025', 'Les régions viticoles'], [1, 'Janvier 2025', 'Le B.A-BA']]);
	expect(findMagazine('1')).toBe(magazines[1]);
	expect(findMagazine('9')).toBeUndefined();
});
it('ni téléphone ni e-mail : le site est public', () => {
	expect(JSON.stringify(magazines)).not.toMatch(/@|(\d{2}[ .]?){5}/);
});
