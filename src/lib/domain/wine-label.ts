import { appellationKey } from './collection.ts';
import type { RegionName } from './regions.ts';
import type { Wine } from './wine.ts';

/**
 * Les IGP viticoles françaises, chacune dans une seule région de la carte, d'après son bassin et ses départements.
 * Source : la liste des 74 IGP de l'INAO, reprise par Wikipédia (« Vin français bénéficiant d'une IGP », 2026).
 * Six n'ont pas de région ici : Calvados, Charentais, Côtes de Meuse, Haute-Vienne, Île-de-France, Lorraine.
 */
export const regionIgps: Record<RegionName, readonly string[]> = {
	Alsace: [],
	Bordelais: ['Atlantique'],
	Bourgogne: ['Coteaux de l’Auxois', 'Sainte-Marie-la-Blanche', 'Saône-et-Loire', 'Yonne'],
	Champagne: ['Coteaux de Coiffy', 'Haute-Marne'],
	Corse: ['Île de Beauté'],
	Jura: ['Franche-Comté'],
	'Languedoc-Roussillon': [
		'Aude', 'Cévennes', 'Coteaux d’Ensérune', 'Coteaux de Béziers', 'Coteaux de Peyriac', 'Coteaux du Pont du Gard',
		'Côte Vermeille', 'Côtes catalanes', 'Côtes de Thau', 'Côtes de Thongue', 'Gard', 'Haute Vallée de l’Aude',
		'Haute Vallée de l’Orb', 'Le Pays cathare', 'Pays d’Hérault', 'Pays d’Oc', 'Saint-Guilhem-le-Désert', 'Terres du Midi',
		'Vallée du Paradis', 'Vallée du Torgan', 'Vicomté d’Aumelas'
	],
	Loire: ['Coteaux de Tannay', 'Coteaux du Cher et de l’Arnon', 'Côtes de la Charité', 'Puy-de-Dôme', 'Urfé', 'Val de Loire'],
	Provence: [
		'Alpes-de-Haute-Provence', 'Alpes-Maritimes', 'Alpilles', 'Hautes-Alpes', 'Maures', 'Méditerranée', 'Mont-Caume',
		'Pays des Bouches-du-Rhône', 'Var'
	],
	Rhône: ['Ardèche', 'Collines rhodaniennes', 'Comtés rhodaniens', 'Coteaux des Baronnies', 'Drôme', 'Vaucluse'],
	Savoie: ['Coteaux de l’Ain', 'Isère', 'Vin des Allobroges'],
	'Sud-Ouest': [
		'Agenais', 'Ariège', 'Aveyron', 'Comté tolosan', 'Coteaux de Glanes', 'Côtes de Gascogne', 'Côtes du Lot', 'Côtes du Tarn',
		'Gers', 'Landes', 'Lavilledieu', 'Pays de Brive', 'Périgord', 'Thézac-Perricard'
	]
};
export const tableWine = 'Vin de France';

export interface WineLabel {
	kind: 'aoc' | 'igp' | 'table';
	name: string;
}

const igpKeys = new Set(Object.values(regionIgps).flat().map(appellationKey));

/** Ce que l'étiquette garantit. Une fiche n'a qu'un champ : on y écrit aussi bien « Chinon » que « IGP Pays d'Oc ». */
export function wineLabel({ appellation, designation }: Pick<Wine, 'appellation' | 'designation'>): WineLabel | undefined {
	const text = (appellation || designation)?.trim();
	if (!text) return;
	if (appellationKey(text) === appellationKey(tableWine)) return { kind: 'table', name: tableWine };
	const name = text.replace(/^IGP\s+|\s+IGP$/i, '');
	return { kind: name !== text || igpKeys.has(appellationKey(name)) ? 'igp' : 'aoc', name };
}
