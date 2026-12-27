import type { StyleSpecification } from 'maplibre-gl';

/** Tout le pays, de la Bretagne à la Corse. */
export const franceBounds: [[number, number], [number, number]] = [[-5.3, 41.3], [9.7, 51.2]];

const fonts = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const name = ['coalesce', ['get', 'name:fr'], ['get', 'name']];

/**
 * Un vrai plan de rues, de la France entière au pas de la porte, dans les teintes de la charte.
 * Données OpenStreetMap, servies par OpenFreeMap : ni clé, ni compte, ni traceur.
 */
export const streetStyle = {
	version: 8,
	glyphs: fonts,
	sources: { streets: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
	layers: [
		{ id: 'ground', type: 'background', paint: { 'background-color': '#F8F7F5' } },
		{ id: 'green', type: 'fill', source: 'streets', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass']]], paint: { 'fill-color': '#E4E0D2', 'fill-opacity': 0.7 } },
		{ id: 'vineyard', type: 'fill', source: 'streets', 'source-layer': 'landcover', filter: ['==', ['get', 'subclass'], 'vineyard'], paint: { 'fill-color': '#B66A63', 'fill-opacity': 0.35 } },
		{ id: 'park', type: 'fill', source: 'streets', 'source-layer': 'park', paint: { 'fill-color': '#E0DDCB', 'fill-opacity': 0.5 } },
		{ id: 'water', type: 'fill', source: 'streets', 'source-layer': 'water', paint: { 'fill-color': '#C9CDCF' } },
		{ id: 'river', type: 'line', source: 'streets', 'source-layer': 'waterway', paint: { 'line-color': '#C9CDCF', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.6, 14, 3] } },
		{ id: 'building', type: 'fill', source: 'streets', 'source-layer': 'building', minzoom: 13, paint: { 'fill-color': '#E6DDD3', 'fill-outline-color': '#D5C8BB' } },
		{
			id: 'street-edge', type: 'line', source: 'streets', 'source-layer': 'transportation', minzoom: 12,
			filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor']]],
			layout: { 'line-cap': 'round', 'line-join': 'round' },
			paint: { 'line-color': '#D8CCC0', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 1.5, 18, 22] }
		},
		{
			id: 'street', type: 'line', source: 'streets', 'source-layer': 'transportation', minzoom: 12,
			filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor']]],
			layout: { 'line-cap': 'round', 'line-join': 'round' },
			paint: { 'line-color': '#FFFFFF', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 12, 0.8, 18, 19] }
		},
		{
			id: 'highway', type: 'line', source: 'streets', 'source-layer': 'transportation', minzoom: 5, maxzoom: 12,
			filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk']]], paint: { 'line-color': '#DCCFC3', 'line-width': 1 }
		},
		{ id: 'border', type: 'line', source: 'streets', 'source-layer': 'boundary', filter: ['all', ['<=', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': '#8B6858', 'line-width': 1.2 } },
		{
			id: 'street-name', type: 'symbol', source: 'streets', 'source-layer': 'transportation_name', minzoom: 14.5,
			layout: { 'symbol-placement': 'line', 'text-field': name, 'text-font': ['Noto Sans Regular'], 'text-size': 11.5 },
			paint: { 'text-color': '#5E443B', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.4 }
		},
		{
			id: 'city', type: 'symbol', source: 'streets', 'source-layer': 'place',
			filter: ['any', ['==', ['get', 'class'], 'city'], ['all', ['>=', ['zoom'], 9], ['in', ['get', 'class'], ['literal', ['town', 'suburb', 'quarter']]]], ['all', ['>=', ['zoom'], 11], ['==', ['get', 'class'], 'village']]],
			layout: { 'text-field': name, 'text-font': ['Noto Sans Italic'], 'text-size': ['interpolate', ['linear'], ['zoom'], 5, 11, 12, 15], 'symbol-sort-key': ['get', 'rank'] },
			paint: { 'text-color': '#651B1B', 'text-halo-color': '#F8F7F5', 'text-halo-width': 1.5 }
		}
	]
} as unknown as StyleSpecification;
