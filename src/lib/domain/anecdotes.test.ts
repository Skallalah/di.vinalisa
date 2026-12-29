import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { anecdotes, uselessFacts } from './anecdotes.ts';
import { emphasize } from './format.ts';

it('deux catégories, comme les infographies : cinq anecdotes datées, quatre savoirs inutiles', () => {
	expect(anecdotes.map(({ date }) => date)).toEqual(['1395', '1553', 'Fin 17e', '1801', '1876']);
	expect(uselessFacts).toHaveLength(4);
	for (const { portrait } of anecdotes) expect(existsSync(`static/portraits/${portrait}.svg`), portrait).toBe(true);
});
it('les mots en gras des infographies restent en gras', () => {
	expect(emphasize('Son **Chambertin**, coupé')).toEqual([
		{ text: 'Son ', isStrong: false }, { text: 'Chambertin', isStrong: true }, { text: ', coupé', isStrong: false }
	]);
	for (const { text } of [...anecdotes, ...uselessFacts]) expect(emphasize(text).some(({ isStrong }) => isStrong), text).toBe(true);
});
