import type { Atlas } from '../domain/atlas.ts';
import { regionSlug } from '../domain/region-guide.ts';
import type { RegionName } from '../domain/regions.ts';

/** Une carte pèse une image : chacune ne se charge qu'à l'ouverture de sa région. */
const files = import.meta.glob<Atlas>('./atlas/*.json', { import: 'default' });

export const loadAtlas = (region: RegionName) => files[`./atlas/${regionSlug(region)}.json`]();
