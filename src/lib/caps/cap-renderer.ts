import { capLacquers, drawEmblem } from './cap-emblems.ts';
import { halveRelief, reliefSize, strikeRelief } from './cap-relief.ts';
import { fragmentShader, vertexShader } from './cap-shader.ts';
import type { Badge, BadgeId, BadgeMetal } from '../domain/badges.ts';
import { compileProgram, isSoftwareRendered } from '../webgl.ts';

export interface CapPose {
	/** Angles en radians : bascule avant-arrière, puis tour sur la verticale. */
	pitch: number;
	yaw: number;
}
export type CapFace = Pick<Badge, 'id' | 'title' | 'metal'>;

export interface CapRenderer {
	/** Vide l'image commune avant d'y poser des capsules. */
	begin(width: number, height: number): HTMLCanvasElement;
	/** Pose une capsule dans un carré, en pixels depuis le coin haut gauche. */
	draw(face: CapFace, x: number, y: number, size: number, pose: CapPose, light: number): void;
	/** Frappe le motif d'avance, pour que la première image n'attende pas. */
	prepare(face: CapFace): void;
	/** Vrai si le système a coupé la 3D, souvent après un passage en arrière-plan : il faut recharger le moteur. */
	isLost(): boolean;
}

const metalColors: Record<BadgeMetal, readonly [number, number, number]> = {
	copper: [0.93, 0.46, 0.29],
	silver: [0.92, 0.92, 0.93],
	gold: [1, 0.71, 0.25]
};
const rawTin = [0.6, 0.56, 0.55] as const;

/** Une couleur d'écran ramenée en lumière. */
const toLight = (hex: string) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);

function toMatrix({ pitch, yaw }: CapPose) {
	const [cx, sx, cy, sy] = [Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw)];
	// Par colonnes, comme l'attend WebGL.
	return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
}

function createRenderer(): CapRenderer {
	const canvas = document.createElement('canvas');
	const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
	if (!gl) throw new Error('WebGL 2 indisponible');
	if (isSoftwareRendered(gl)) throw new Error('Pas de carte graphique');
	const program = compileProgram(gl, vertexShader, fragmentShader);
	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(gl.getAttribLocation(program, 'position'), 2, gl.FLOAT, false, 0, 0);
	const at = Object.fromEntries(
		['uTurn', 'uMetal', 'uLacquer', 'uIsStruck', 'uLight', 'uPixel'].map((name) => [name, gl.getUniformLocation(program, name)])
	);
	const reliefs = new Map<BadgeId, WebGLTexture>();

	function reliefOf({ id, title }: CapFace) {
		const known = reliefs.get(id);
		if (known) return known;
		const pixels = drawEmblem(id, title).getContext('2d')!.getImageData(0, 0, reliefSize, reliefSize);
		const texture = gl!.createTexture();
		gl!.bindTexture(gl!.TEXTURE_2D, texture);
		let relief = strikeRelief(pixels.data, reliefSize);
		const smallest = 3;
		for (let level = 0, size = reliefSize; level <= smallest; level++, size /= 2) {
			gl!.texImage2D(gl!.TEXTURE_2D, level, gl!.RG16F, size, size, 0, gl!.RG, gl!.FLOAT, relief);
			relief = halveRelief(relief, size);
		}
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAX_LEVEL, smallest);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
		for (const wrap of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T]) gl!.texParameteri(gl!.TEXTURE_2D, wrap, gl!.CLAMP_TO_EDGE);
		reliefs.set(id, texture);
		return texture;
	}

	return {
		begin(width, height) {
			if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
			gl.viewport(0, 0, width, height);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			return canvas;
		},
		draw(face, x, y, size, pose, light) {
			gl.bindTexture(gl.TEXTURE_2D, reliefOf(face));
			gl.viewport(Math.round(x), Math.round(canvas.height - y - size), Math.round(size), Math.round(size));
			gl.uniformMatrix3fv(at.uTurn, false, toMatrix(pose));
			gl.uniform3fv(at.uMetal, face.metal ? metalColors[face.metal] : rawTin);
			gl.uniform3fv(at.uLacquer, toLight(capLacquers[face.id]));
			gl.uniform1f(at.uIsStruck, face.metal ? 1 : 0);
			gl.uniform1f(at.uLight, light);
			gl.uniform1f(at.uPixel, 2.6 / size);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		prepare: reliefOf,
		isLost: () => gl.isContextLost()
	};
}

let shared: CapRenderer | undefined;
let failure: unknown;

/** Un seul moteur pour toutes les capsules. Les polices du motif doivent être là avant de frapper. */
export async function loadCapRenderer(): Promise<CapRenderer> {
	if (failure) throw failure;
	await Promise.all(['500 40px "Newsreader Variable"', '800 40px "Urbanist Variable"'].map((font) => document.fonts.load(font)));
	try {
		if (shared?.isLost()) shared = undefined;
		return (shared ??= createRenderer());
	} catch (error) {
		failure = error;
		throw error;
	}
}
