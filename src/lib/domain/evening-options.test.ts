import { expect, it } from 'vitest';
import { missingBets } from './evening-options.ts';
import { findWine } from './tasted-wines.ts';

it('dit à l’hôte quels paris manquent à un vin', () => {
	expect(missingBets(findWine('blanc-bec')!)).toEqual([]);
	expect(missingBets(findWine('gouyats')!)).toEqual(['région']);
	expect(missingBets({ id: 'x', title: 'x', type: 'red', grapes: [] })).toEqual(['région', 'cépage', 'millésime']);
});
