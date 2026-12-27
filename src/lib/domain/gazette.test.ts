import { expect, it } from 'vitest';
import { findIssue, issues } from './gazette.ts';

it('un numéro par dégustation, le plus récent d’abord, blancs servis avant les rouges', () => {
	expect(issues.map(({ number, wines }) => [number, wines.length])).toEqual([[3, 4], [2, 7], [1, 6]]);
	const types = findIssue('3')!.wines.map(({ type }) => type);
	expect(types).toEqual(['white', 'white', 'red', 'red']);
	expect(findIssue('2')!.regions).toContain('Loire');
	expect(findIssue('9')).toBeUndefined();
});
