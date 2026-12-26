/** Côté, en pixels, de l'image du motif frappé dans une capsule. */
export const reliefSize = 512;

/**
 * Transforme un dessin (0 à 255) en relief frappé : R = hauteur aux bords adoucis,
 * G = dessin net, qui sépare le métal nu de la laque.
 */
export function strikeRelief(drawing: Uint8ClampedArray, size: number, softness = 3): Float32Array {
	const heights = new Float32Array(size * size);
	for (let i = 0; i < heights.length; i++) heights[i] = drawing[i * 4] / 255;
	const sharp = heights.slice();
	// Deux moyennes glissantes de suite approchent un flou gaussien.
	const line = new Float32Array(size);
	const blurLine = (start: number, stride: number) => {
		const at = (i: number) => heights[start + Math.min(size - 1, Math.max(0, i)) * stride];
		let sum = 0;
		for (let i = -softness; i <= softness; i++) sum += at(i);
		for (let i = 0; i < size; i++) {
			line[i] = sum / (2 * softness + 1);
			sum += at(i + softness + 1) - at(i - softness);
		}
		for (let i = 0; i < size; i++) heights[start + i * stride] = line[i];
	};
	for (let pass = 0; pass < 2; pass++) {
		for (let i = 0; i < size; i++) blurLine(i * size, 1);
		for (let i = 0; i < size; i++) blurLine(i, size);
	}
	const relief = new Float32Array(size * size * 2);
	for (let i = 0; i < heights.length; i++) {
		relief[i * 2] = heights[i];
		relief[i * 2 + 1] = sharp[i];
	}
	return relief;
}

/** Le même relief en deux fois plus petit, pour une capsule vue de loin sans scintillement. */
export function halveRelief(relief: Float32Array, size: number): Float32Array {
	const half = size / 2;
	const smaller = new Float32Array(half * half * 2);
	for (let y = 0; y < half; y++)
		for (let x = 0; x < half; x++)
			for (let channel = 0; channel < 2; channel++) {
				const from = (y * 2 * size + x * 2) * 2 + channel;
				smaller[(y * half + x) * 2 + channel] =
					(relief[from] + relief[from + 2] + relief[from + size * 2] + relief[from + size * 2 + 2]) / 4;
			}
	return smaller;
}
