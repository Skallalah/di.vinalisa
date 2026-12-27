import type { Scale } from './robe.ts';

/** Les instants notés après la gorgée, et l'intensité ressentie à chacun, de 0 à 10. */
export const finishSeconds = [0, 2, 4, 6, 8, 10] as const;
export const maxIntensity = 10;
export type Finish = readonly number[];

/** En dessous, on considère que le vin a quitté la bouche. */
const faintest = 2;
const last = finishSeconds.length - 1;

/** Durée en secondes, là où la courbe passe pour la dernière fois sous le seuil. */
export function finishLength(finish: Finish): number {
	const lastFelt = finish.findLastIndex((intensity) => intensity >= faintest);
	if (lastFelt < 0) return 0;
	if (lastFelt === last) return finishSeconds[last];
	const [from, to] = [finish[lastFelt], finish[lastFelt + 1]];
	const gap = finishSeconds[lastFelt + 1] - finishSeconds[lastFelt];
	return Math.round(finishSeconds[lastFelt] + (gap * (from - faintest)) / (from - to));
}

export const describeFinish = (seconds: number) => (seconds < 4 ? 'Courte' : seconds < 8 ? 'Moyenne' : 'Longue');

/** Une décroissance régulière. Sert de départ, et à relire les fiches notées de 1 à 5. */
export function finishFromLength(length: Scale): number[] {
	const duration = [2, 4, 6, 8, 11][length - 1];
	return finishSeconds.map((second) => Math.round(9 * (faintest / 9) ** (second / duration)));
}

/** Relit une courbe enregistrée. L'échelle allait d'abord jusqu'à douze secondes : la fin de ces courbes est coupée. */
export function readFinish(value: unknown): number[] | undefined {
	if (!Array.isArray(value) || value.length < finishSeconds.length || value.length > finishSeconds.length + 1) return undefined;
	const finish = value.slice(0, finishSeconds.length);
	const isValid = finish.every((intensity) => Number.isInteger(intensity) && intensity >= 0 && intensity <= maxIntensity);
	return isValid ? finish : undefined;
}

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));

export const nearestSecond = (x: number, width: number) => clamp(Math.round((x / width) * last), last);
export const intensityAt = (y: number, height: number) => clamp(Math.round((1 - y / height) * maxIntensity), maxIntensity);

/** Courbe lisse qui ne dépasse jamais ses points (interpolation cubique monotone). */
export function smoothPath(points: readonly { x: number; y: number }[]): string {
	const slope = (i: number) => (points[i + 1].y - points[i].y) / (points[i + 1].x - points[i].x);
	const tangents = points.map((_, i) => {
		if (i === 0) return slope(0);
		if (i === points.length - 1) return slope(i - 1);
		const [before, after] = [slope(i - 1), slope(i)];
		return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
	});
	return points
		.map(({ x, y }, i) => {
			if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
			const from = points[i - 1];
			const third = (x - from.x) / 3;
			const controls = [from.x + third, from.y + tangents[i - 1] * third, x - third, y - tangents[i] * third, x, y];
			return `C${controls.map((value) => value.toFixed(1)).join(' ')}`;
		})
		.join('');
}
