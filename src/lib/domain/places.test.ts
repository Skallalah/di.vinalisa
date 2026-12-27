import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { directionsTo, places, placesOf } from './places.ts';

it('Julhès est le premier caviste ; aucun bar à vin tant que personne n’en recommande', () => {
	expect(placesOf('shop').map(({ name }) => name)).toEqual(['Julhès Saint-Martin']);
	expect(placesOf('bar')).toEqual([]);
});
it('chaque lieu a ses photos, ses horaires et une position en France', () => {
	for (const { photos, hours, position: [longitude, latitude] } of places) {
		expect(photos.every(({ src }) => existsSync(`static${src}`))).toBe(true);
		expect(hours.length).toBeGreaterThan(0);
		expect(longitude > -5.5 && longitude < 9.7 && latitude > 41 && latitude < 51.2).toBe(true);
	}
});
it('mène à l’itinéraire par son nom et son adresse', () => {
	expect(directionsTo(places[0])).toBe('https://www.google.com/maps/dir/?api=1&destination=Julh%C3%A8s%20Saint-Martin%2C%2059%20rue%20du%20Faubourg%20Saint-Martin%2C%2075010%20Paris');
});
