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

const segmentsPerGroup = 12;

/**
 * Prépare la recherche du point le plus proche. Les segments sont groupés par boîtes :
 * la plupart des groupes sont écartés d'un seul calcul, sinon l'écran gèlerait au lancement.
 */
function createSampler({ points, normals }: ProfileCurve) {
	const r = Float64Array.from(points, ([radius]) => radius);
	const y = Float64Array.from(points, ([, height]) => height);
	const segmentCount = points.length - 1;
	const groupCount = Math.ceil(segmentCount / segmentsPerGroup);
	const boxes = new Float64Array(groupCount * 4);
	for (let group = 0; group < groupCount; group++) {
		const start = group * segmentsPerGroup;
		const end = Math.min(start + segmentsPerGroup, segmentCount) + 1;
		const [radii, heights] = [r.subarray(start, end), y.subarray(start, end)];
		boxes.set([Math.min(...radii), Math.max(...radii), Math.min(...heights), Math.max(...heights)], group * 4);
	}
	let nearestGroup = 0;

	/** Rayons où le profil traverse cette hauteur : un point est dedans s'il en a un nombre impair devant lui. */
	function crossingsAt(height: number): number[] {
		const crossings: number[] = [];
		for (let i = 0; i < segmentCount; i++)
			if (y[i] > height !== y[i + 1] > height)
				crossings.push(r[i] + ((height - y[i]) / (y[i + 1] - y[i])) * (r[i + 1] - r[i]));
		return crossings;
	}

	/** Écrit la distance signée (négative dedans) et la normale lissée au point le plus proche. */
	function sample(
		radius: number,
		height: number,
		crossings: number[],
		distances: Float32Array,
		distanceAt: number,
		normalsOut: Float32Array,
		normalAt: number
	) {
		let best = Infinity;
		let bestSegment = 0;
		let bestT = 0;
		// Le groupe du point précédent est presque toujours le bon : on commence par lui.
		const firstGroup = nearestGroup;
		for (let k = -1; k < groupCount; k++) {
			const group = k < 0 ? firstGroup : k;
			if (k === firstGroup) continue;
			const dr = Math.max(boxes[group * 4] - radius, 0, radius - boxes[group * 4 + 1]);
			const dy = Math.max(boxes[group * 4 + 2] - height, 0, height - boxes[group * 4 + 3]);
			if (dr * dr + dy * dy > best) continue;
			const start = group * segmentsPerGroup;
			const end = Math.min(start + segmentsPerGroup, segmentCount);
			for (let i = start; i < end; i++) {
				const sr = r[i + 1] - r[i];
				const sy = y[i + 1] - y[i];
				const along = ((radius - r[i]) * sr + (height - y[i]) * sy) / (sr * sr + sy * sy);
				const t = along < 0 ? 0 : along > 1 ? 1 : along;
				const er = radius - r[i] - sr * t;
				const ey = height - y[i] - sy * t;
				const distance = er * er + ey * ey;
				if (distance < best || (distance === best && i < bestSegment)) {
					best = distance;
					bestSegment = i;
					bestT = t;
					nearestGroup = group;
				}
			}
		}
		let isInside = false;
		for (let i = 0; i < crossings.length; i++) if (radius < crossings[i]) isInside = !isInside;
		distances[distanceAt] = (isInside ? -1 : 1) * Math.sqrt(best);

		const from = normals[bestSegment];
		const to = normals[bestSegment + 1];
		const nr = from[0] + (to[0] - from[0]) * bestT;
		const ny = from[1] + (to[1] - from[1]) * bestT;
		const length = Math.sqrt(nr * nr + ny * ny) || 1;
		normalsOut[normalAt] = nr / length;
		normalsOut[normalAt + 1] = ny / length;
	}
	return { crossingsAt, sample };
}

/** Deux textures RGBA : distances (extérieur, intérieur) et normales (extérieur xy, intérieur zw). */
export function buildProfileTextures() {
	const { width, height } = profileTextureSize;
	const { radius, bottom, top } = profileBounds;
	const outer = createSampler(buildCurve(outerSections));
	const inner = createSampler(buildCurve(innerSections));
	const distances = new Float32Array(width * height * 4);
	const normals = new Float32Array(width * height * 4);
	for (let row = 0; row < height; row++) {
		const y = bottom + (row / (height - 1)) * (top - bottom);
		const outerCrossings = outer.crossingsAt(y);
		const innerCrossings = inner.crossingsAt(y);
		for (let column = 0; column < width; column++) {
			const r = (column / (width - 1)) * radius;
			const at = (row * width + column) * 4;
			outer.sample(r, y, outerCrossings, distances, at, normals, at);
			inner.sample(r, y, innerCrossings, distances, at + 1, normals, at + 2);
			// La cavité reste ouverte vers le haut.
			if (y > top - 0.05) distances[at + 1] = -0.05;
		}
	}
	return { distances, normals };
}
