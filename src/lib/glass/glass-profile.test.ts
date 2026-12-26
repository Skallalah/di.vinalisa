import { expect, test } from 'vitest';
import { buildProfileTextures, profileBounds, profileTextureSize } from './glass-profile.ts';

const { distances } = buildProfileTextures();

function distanceAt(r: number, y: number) {
	const { width, height } = profileTextureSize;
	const column = Math.round((r / profileBounds.radius) * (width - 1));
	const row = Math.round(((y - profileBounds.bottom) / (profileBounds.top - profileBounds.bottom)) * (height - 1));
	const at = (row * width + column) * 4;
	return { outer: distances[at], inner: distances[at + 1] };
}

test('la jambe est pleine, la paraison est creuse', () => {
	expect(distanceAt(0, 0.5).outer).toBeLessThan(0);
	expect(distanceAt(0, 0.5).inner).toBeGreaterThan(0);
	expect(distanceAt(0, 1.5).inner).toBeLessThan(0);
});

test('l’air autour du verre est dehors', () => {
	expect(distanceAt(0.58, 1.5).outer).toBeGreaterThan(0);
	expect(distanceAt(0.3, 0.5).outer).toBeGreaterThan(0);
});

test('la paroi garde partout une épaisseur : la cavité ne perce jamais l’extérieur', () => {
	for (let y = 1; y < 2.2; y += 0.02)
		for (let r = 0; r < 0.55; r += 0.005) {
			const { outer, inner } = distanceAt(r, y);
			if (inner < 0) expect(outer).toBeLessThan(-0.006);
		}
});
