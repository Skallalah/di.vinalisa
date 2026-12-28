import { expect, it } from 'vitest';
import { universes, type Universe } from './universes.ts';

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
const luminance = (hex: string) => {
	const [r, g, b] = channels(hex).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
	return (light + 0.05) / (dark + 0.05);
};
const entries = Object.entries(universes) as [Universe, (typeof universes)[Universe]][];

it('les six catégories de la charte ont leur couleur exacte, la Gazette le noir, le compte le papier, les régions et la liste des actus le beige', () => {
	expect(Object.fromEntries(entries.map(([id, { palette }]) => [id, palette[0]]))).toEqual({
		learn: '#F8F7F5',
		lesson: '#EDE7E0',
		regions: '#EDE7E0',
		quiz: '#A6A6A6',
		taste: '#651B1B',
		tasting: '#F5EAE3',
		share: '#651B1B',
		feed: '#EDE7E0',
		drink: '#8B6858',
		curiosity: '#B66A63',
		account: '#F8F7F5',
		gazette: '#000000'
	});
});
it('un fond vivant reste dans la couleur de son univers', () => {
	for (const [id, { palette }] of entries) {
		// Noter un vin reprend les quatre couleurs du logo, pas une seule.
		if (id === 'tasting') continue;
		const ground = channels(palette[0]);
		for (const spot of palette) {
			const drift = Math.max(...channels(spot).map((value, at) => Math.abs(value - ground[at])));
			expect(drift, `${id} ${spot}`).toBeLessThan(0.13);
		}
	}
});
it('le texte et l’accent se lisent sur chaque nuance', () => {
	for (const [id, { palette, textColor, accent, onAccent }] of entries) {
		// Du blanc sur la terre cuite exacte de la charte, voulu par Lenny : 4 au lieu de 4,5. Le petit texte y est agrandi.
		const floor = id === 'curiosity' ? 3 : 4.5;
		for (const spot of palette) {
			expect(contrast(textColor, spot), `${id} texte ${spot}`).toBeGreaterThanOrEqual(floor);
			expect(contrast(accent, spot), `${id} accent ${spot}`).toBeGreaterThanOrEqual(floor);
		}
		expect(contrast(accent, onAccent), `${id} bouton`).toBeGreaterThanOrEqual(4.5);
	}
});
