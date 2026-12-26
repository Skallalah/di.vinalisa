import { expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { activities, findActivity } from './activity.ts';
import { tastedWines } from './tasted-wines.ts';

it('mêle soirées, bouteilles et lieux, du plus récent au plus ancien', () => {
	expect(new Set(activities.map((activity) => activity.kind))).toEqual(new Set(['evening', 'bottle', 'place']));
	const dates = activities.map((activity) => activity.date);
	expect(dates).toEqual(dates.toSorted().reverse());
	expect(findActivity(activities[2].id)).toBe(activities[2]);
});
it('ne cite que des vins et des photos qui existent', () => {
	for (const activity of activities) {
		const wineIds = activity.kind === 'evening' ? activity.wineIds : activity.wineId ? [activity.wineId] : [];
		for (const id of wineIds) expect(tastedWines.map((wine) => wine.id)).toContain(id);
		for (const photo of activity.kind === 'bottle' ? [] : activity.photos) expect(existsSync(`static${photo.path}`)).toBe(true);
	}
});
