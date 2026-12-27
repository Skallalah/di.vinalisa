import { expect, it } from 'vitest';
import { cleanUsername, findTastings } from './profile.ts';

it('un pseudo s’écrit en minuscules, sans espace ni accent', () => {
	expect(cleanUsername('  @Léa du Vin! ')).toBe('lea.du.vin');
	expect(cleanUsername('x'.repeat(40))).toHaveLength(20);
	expect(cleanUsername('...')).toBe('');
});
it('mes dégustations réunissent les soirées jouées ici, puis les carnets de la Gazette', () => {
	const evening = { id: 'e1', name: 'Chez moi', date: '2026-12-26T12:00:00.000Z', role: 'guest', points: 23, rank: 2, grapesFound: 1 } as const;
	const tastings = findTastings([evening]);
	expect(tastings.map(({ id }) => id)).toEqual(['e1', 'gazette-3', 'gazette-2', 'gazette-1']);
	expect(tastings[0]).toMatchObject({ title: 'Chez moi', detail: '2e, 23 points' });
	expect(tastings[1]).toMatchObject({ href: '/ressources/gazette/3' });
	expect(tastings[1].wines).toHaveLength(4);
	expect(findTastings([{ ...evening, role: 'host' }])[0].detail).toBe('Tu recevais');
});
