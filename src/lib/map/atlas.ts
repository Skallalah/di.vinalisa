import type { Atlas, AtlasDetails, Ground } from '../domain/atlas.ts';
import { regionSlug } from '../domain/region-guide.ts';
import type { RegionName } from '../domain/regions.ts';

/** Une carte pèse une image : chacune ne se charge qu'à l'ouverture de sa région. */
const files = import.meta.glob<Atlas>('./atlas/*.json', { import: 'default' });
/** Les vignes et les villages d'une sous-région : on ne les charge qu'en s'en approchant. */
const details = import.meta.glob<AtlasDetails>('./atlas/details/*.json', { import: 'default' });
const ground = import.meta.glob<Ground>('./ground.json', { import: 'default' });

export const loadAtlas = (region: RegionName) => files[`./atlas/${regionSlug(region)}.json`]();
export const loadDetails = async (region: RegionName, folder: string) => details[`./atlas/details/${regionSlug(region)}.${folder}.json`]?.();
/** La France entière, la même sous les douze cartes. */
export const loadGround = () => ground['./ground.json']();
