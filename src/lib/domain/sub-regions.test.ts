import { expect, it } from 'vitest';
import { appellationKey } from './collection.ts';
import { appellationGroups } from './region-guide.ts';
import { regionNames } from './regions.ts';
import { subRegions } from './sub-regions.ts';

it('chaque appellation rangée existe dans sa région, et n’est rangée qu’une fois', () => {
	for (const region of regionNames) {
		const known = new Set(appellationGroups(region, []).flatMap(({ appellations }) => appellations.map(({ name }) => appellationKey(name))));
		const sorted = subRegions[region].flatMap(({ appellations }) => appellations.map(appellationKey));
		expect(sorted.filter((key) => !known.has(key)), region).toEqual([]);
		expect(new Set(sorted).size, region).toBe(sorted.length);
	}
});
