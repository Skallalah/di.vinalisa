import { buildProfileTextures, profileTextureSize } from './glass-profile.ts';
import { fragmentShader, vertexShader } from './glass-shader.ts';

export type GlassUniforms = Record<string, readonly number[]>;

export interface GlassRenderer {
	/** Dessine un verre et renvoie l'image du moteur, valable jusqu'au dessin suivant. */
	render(width: number, height: number, samples: number, uniforms: GlassUniforms): HTMLCanvasElement;
	onLost(listener: () => void): () => void;
}

function compile(gl: WebGL2RenderingContext): WebGLProgram {
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertexShader],
		[gl.FRAGMENT_SHADER, fragmentShader]
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader));
		throw new Error(`Verre : ${gl.getProgramInfoLog(program)} ${logs?.join(' ')}`);
	}
	return program;
}

/** Sans carte graphique, chaque image prendrait des secondes et figerait l'écran. */
function isSoftwareRendered(gl: WebGL2RenderingContext): boolean {
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
	return /swiftshader|llvmpipe|software|basic render/i.test(name);
}

function createRenderer(): GlassRenderer {
	const canvas = document.createElement('canvas');
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		alpha: false,
		powerPreference: 'high-performance'
	});
	if (!gl) throw new Error('WebGL 2 indisponible');
	if (isSoftwareRendered(gl)) throw new Error('Pas de carte graphique');

	const program = compile(gl);
	gl.useProgram(program);
	const locations = new Map<string, WebGLUniformLocation | null>();
	const at = (name: string) => {
		if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
		return locations.get(name)!;
	};

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const { distances, normals } = buildProfileTextures();
	[distances, normals].forEach((data, unit) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		const { width, height } = profileTextureSize;
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.FLOAT, data);
		for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
			gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
		for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
			gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
	});
	gl.uniform1i(at('uDistances'), 0);
	gl.uniform1i(at('uNormals'), 1);

	const listeners = new Set<() => void>();
	canvas.addEventListener('webglcontextlost', () => {
		shared = undefined;
		listeners.forEach((listener) => listener());
	});

	return {
		render(width, height, samples, uniforms) {
			// L'image ne fait que grandir : deux verres de tailles différentes se la partagent.
			if (canvas.width < width) canvas.width = width;
			if (canvas.height < height) canvas.height = height;
			gl.viewport(0, 0, width, height);
			gl.uniform2f(at('uResolution'), width, height);
			gl.uniform1i(at('uSamples'), samples);
			for (const [name, value] of Object.entries(uniforms)) {
				if (value.length === 1) gl.uniform1f(at(name), value[0]);
				else if (value.length === 2) gl.uniform2fv(at(name), value);
				else gl.uniform3fv(at(name), value);
			}
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			return canvas;
		},
		onLost(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		}
	};
}

let shared: GlassRenderer | undefined;
let failure: unknown;

/** Un seul moteur pour toute l'app : le préparer prend plus d'une seconde sur certains appareils. */
export function getGlassRenderer(): GlassRenderer {
	// Un échec est définitif : réessayer à chaque écran gèlerait un appareil sans carte graphique.
	if (failure) throw failure;
	try {
		return (shared ??= createRenderer());
	} catch (error) {
		failure = error;
		throw error;
	}
}

/** À appeler quand l'app est au repos, pour que le premier verre s'affiche sans attente. */
export function warmUpGlassRenderer() {
	try {
		getGlassRenderer().render(2, 2, 1, { uFraming: [1, 1, 1], uBackground: Array(15).fill(0) });
	} catch {
		// Le verre signalera lui-même l'absence de carte graphique et montrera une photo.
	}
}
