import type { DrawingName } from '../design/drawings/index.ts';
import type { Photo } from './booklets.ts';

export type PlaceKind = 'shop' | 'bar';
export const placeKinds: readonly { id: PlaceKind; name: string; drawing: DrawingName }[] = [
	{ id: 'shop', name: 'Cavistes', drawing: 'caviste' },
	{ id: 'bar', name: 'Bars à vin', drawing: 'bar-a-vin' }
];

export interface Place {
	slug: string;
	name: string;
	kind: PlaceKind;
	address: string;
	/** Longitude, latitude. */
	position: readonly [number, number];
	/** Pourquoi Di.Vinalisa le recommande. */
	note: string;
	/** La première sert d'épingle sur la carte. */
	photos: readonly Photo[];
	hours: readonly { days: string; slots: readonly string[] }[];
}

/** Les adresses recommandées par Di.Vinalisa. Aucune n'est inventée : la liste grandira avec les siennes. */
export const places: readonly Place[] = [
	{
		slug: 'julhes-saint-martin',
		name: 'Julhès Saint-Martin',
		kind: 'shop',
		address: '59 rue du Faubourg Saint-Martin, 75010 Paris',
		position: [2.356887, 48.871521],
		note: 'Le caviste des trois dégustations Di.Vinalisa.',
		photos: [
			{ src: '/gazette/photos/julhes-devanture.webp', alt: 'La devanture de Julhès Saint-Martin', width: 509, height: 304 },
			{ src: '/gazette/julhes.jpg', alt: 'Les rayons de vins de Julhès Saint-Martin', width: 1009, height: 442 }
		],
		hours: [
			{ days: 'Lundi au jeudi', slots: ['11:00 à 14:30', '15:00 à 20:30'] },
			{ days: 'Vendredi et samedi', slots: ['10:00 à 14:30', '15:00 à 20:30'] },
			{ days: 'Dimanche', slots: ['10:30 à 14:30', '15:00 à 20:30'] }
		]
	}
];

export const placesOf = (kind: PlaceKind) => places.filter((place) => place.kind === kind);

/** L'itinéraire, dans l'app de cartes du téléphone. */
export const directionsTo = ({ name, address }: Place) =>
	`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name}, ${address}`)}`;
