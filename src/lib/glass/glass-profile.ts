/**
 * Le profil du verre, et les textures de distance que le shader parcourt.
 * Unités : le verre mesure 2,22 de haut, sa plus grande largeur vaut 1.
 */
type Point = [radius: number, height: number];

const thickness = { rim: 2.22 };

/** Extérieur : pied, jambe, paraison, buvant. Chaque tronçon est lissé séparément. */
const outerSections: Point[][] = [
	[[0, 0], [0.4, 0]],
	[[0.4, 0], [0.416, 0.007], [0.405, 0.018], [0.25, 0.042], [0.11, 0.085], [0.054, 0.16], [0.038, 0.3], [0.034, 0.55], [0.038, 0.78], [0.056, 0.89], [0.115, 0.962], [0.24, 1.045], [0.38, 1.18], [0.47, 1.34], [0.5, 1.5], [0.487, 1.68], [0.447, 1.88], [0.402, 2.05], [0.362, thickness.rim]],
	[[0.362, thickness.rim], [0, thickness.rim]]
];

/** Intérieur : la cavité, prolongée au-dessus du buvant pour laisser le verre ouvert. */
const innerSections: Point[][] = [
	[[0, 0.992], [0.1, 1.004], [0.226, 1.063], [0.368, 1.19], [0.459, 1.345], [0.489, 1.5], [0.4765, 1.68], [0.437, 1.88], [0.392, 2.05], [0.353, thickness.rim], [0.33, 2.32]],
	[[0.33, 2.32], [0.33, 2.7]]
];

/** Zone couverte par les textures. */
export const profileBounds = { radius: 0.6, bottom: -0.1, top: 2.7 };
export const profileTextureSize = { width: 128, height: 512 };

interface ProfileCurve {
	points: Point[];
	normals: Point[];
}

function smoothSection(section: Point[], steps: number): Point[] {
	if (section.length === 2) return section;
	const result: Point[] = [];
	for (let i = 0; i < section.length - 1; i++) {
		const p0 = section[i - 1] ?? section[i];
		const [p1, p2] = [section[i], section[i + 1]];
		const p3 = section[i + 2] ?? p2;
		// Catmull-Rom centripète : pas de boucle ni de dépassement entre points inégaux.
		const knot = (a: Point, b: Point) => Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]) ** 0.5, 1e-4);
		const [d1, d2, d3] = [knot(p0, p1), knot(p1, p2), knot(p2, p3)];
		const tangent = (axis: 0 | 1, end: boolean) =>
			end
				? d2 * ((p2[axis] - p1[axis]) / d2 - (p3[axis] - p1[axis]) / (d2 + d3) + (p3[axis] - p2[axis]) / d3)
				: d2 * ((p1[axis] - p0[axis]) / d1 - (p2[axis] - p0[axis]) / (d1 + d2) + (p2[axis] - p1[axis]) / d2);
		for (let step = 0; step < steps; step++) {
			const t = step / steps;
			const at = (axis: 0 | 1) => {
				const [m1, m2] = [tangent(axis, false), tangent(axis, true)];
				const [a, b] = [p1[axis], p2[axis]];
				return (2 * a - 2 * b + m1 + m2) * t ** 3 + (-3 * a + 3 * b - 2 * m1 - m2) * t ** 2 + m1 * t + a;
			};
			result.push([at(0), at(1)]);
		}
	}
	result.push(section[section.length - 1]);
	return result;
}

function buildCurve(sections: Point[][]): ProfileCurve {
	const points = sections.flatMap((section, index) => smoothSection(section, 14).slice(index ? 1 : 0));
	const normals = points.map((_, i): Point => {
		const [a, b] = [points[Math.max(i - 1, 0)], points[Math.min(i + 1, points.length - 1)]];
		const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		return [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
	});
	return { points, normals };
}

/** Distance signée au profil (négative dedans) et normale lissée au point le plus proche. */
function sampleCurve({ points, normals }: ProfileCurve, r: number, y: number) {
	let best = Infinity;
	let normal: Point = [1, 0];
	let isInside = false;
	for (let i = 0; i < points.length - 1; i++) {
		const [ar, ay] = points[i];
		const [br, by] = points[i + 1];
		const [dr, dy] = [br - ar, by - ay];
		const t = Math.min(1, Math.max(0, ((r - ar) * dr + (y - ay) * dy) / (dr * dr + dy * dy)));
		const distance = (r - ar - dr * t) ** 2 + (y - ay - dy * t) ** 2;
		if (distance < best) {
			best = distance;
			const [n0, n1] = [normals[i], normals[i + 1]];
			normal = [n0[0] + (n1[0] - n0[0]) * t, n0[1] + (n1[1] - n0[1]) * t];
		}
		if (ay > y !== by > y && r < ar + ((y - ay) / dy) * dr) isInside = !isInside;
	}
	const length = Math.hypot(...normal) || 1;
	return {
		distance: (isInside ? -1 : 1) * Math.sqrt(best),
		normal: [normal[0] / length, normal[1] / length] as Point
	};
}

/** Deux textures RGBA : distances (extérieur, intérieur) et normales (extérieur xy, intérieur zw). */
export function buildProfileTextures() {
	const { width, height } = profileTextureSize;
	const { radius, bottom, top } = profileBounds;
	const outer = buildCurve(outerSections);
	const inner = buildCurve(innerSections);
	const distances = new Float32Array(width * height * 4);
	const normals = new Float32Array(width * height * 4);
	for (let row = 0; row < height; row++)
		for (let column = 0; column < width; column++) {
			const r = (column / (width - 1)) * radius;
			const y = bottom + (row / (height - 1)) * (top - bottom);
			const [out, into] = [sampleCurve(outer, r, y), sampleCurve(inner, r, y)];
			const at = (row * width + column) * 4;
			distances.set([out.distance, y > top - 0.05 ? -0.05 : into.distance], at);
			normals.set([...out.normal, ...into.normal], at);
		}
	return { distances, normals };
}
