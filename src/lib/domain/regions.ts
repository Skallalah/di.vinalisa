/** Les douze régions de la carte Di.Vinalisa. */
export const regionNames = [
	'Alsace', 'Bordelais', 'Bourgogne', 'Champagne', 'Corse', 'Jura',
	'Languedoc-Roussillon', 'Loire', 'Provence', 'Rhône', 'Savoie', 'Sud-Ouest'
] as const;

export type RegionName = (typeof regionNames)[number];
