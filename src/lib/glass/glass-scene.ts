import { motion } from '../design/tokens.ts';
import type { RobeAppearance } from '../domain/robe.ts';
import { buildProfileTextures, profileTextureSize } from './glass-profile.ts';
import { fragmentShader, vertexShader } from './glass-shader.ts';

export interface GlassFraming {
	/** Centre de la paraison, en fraction de la surface (0,0 en haut à gauche). */
	x: number;
	y: number;
	/** Largeur de la paraison, en pixels CSS. */
	width: number;
}

export interface GlassScene {
	setAppearance(appearance: RobeAppearance): void;
	setBackground(palette: readonly string[], isDark: boolean): void;
	setFraming(framing: GlassFraming): void;
	setTilt(radians: number): void;
	pour(): void;
	resize(width: number, height: number): void;
	destroy(): void;
}

type Rgb = [number, number, number];

const maxTilt = 0.6;
const restingLevel = 1.4;
const emptyLevel = 1.0;

const toLinear = (hex: string): Rgb => {
	const channel = (at: number) => {
		const value = parseInt(hex.slice(at, at + 2), 16) / 255;
		return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	};
	return [channel(1), channel(3), channel(5)];
};

/** Tend vers une cible sans dépendre du nombre d'images par seconde. */
const approach = (from: number, to: number, rate: number, dt: number) =>
	to + (from - to) * Math.exp(-rate * dt);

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

/** Lève une erreur si le téléphone ne sait pas dessiner le verre : l'appelant affiche alors une photo. */
export function createGlassScene(
	canvas: HTMLCanvasElement,
	{ reducedMotion, onTooSlow }: { reducedMotion: boolean; onTooSlow?: () => void }
): GlassScene {
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		alpha: false,
		powerPreference: 'high-performance',
		failIfMajorPerformanceCaveat: true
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

	const triangle = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'position');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const { distances, normals } = buildProfileTextures();
	const textures = [distances, normals].map((data, unit) => {
		const texture = gl.createTexture();
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, texture);
		const { width, height } = profileTextureSize;
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.FLOAT, data);
		for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
			gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
		for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
			gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
		return texture;
	});
	gl.uniform1i(at('uDistances'), 0);
	gl.uniform1i(at('uNormals'), 1);

	// Valeurs affichées, qui rejoignent leurs cibles en douceur.
	let shown: { color: Rgb; opacity: number; haze: number; legs: number } | undefined;
	let target: typeof shown;
	let shownBackground: Rgb[] | undefined;
	let targetBackground: Rgb[] = [];
	let shownDark = 1;
	let targetDark = 1;
	let framing: GlassFraming = { x: 0.5, y: 0.5, width: 300 };

	let tilt = 0;
	let tiltSpeed = 0;
	let tiltTarget = 0;
	const slosh = { x: 0, z: 0, xSpeed: 0, zSpeed: 0 };
	let level = restingLevel;
	let ripple = 0;
	let stream = 0;
	let pourTime = Infinity;
	let coat = 0;
	let coatAge = 0;

	let size = { width: 1, height: 1 };
	let density = Math.min(devicePixelRatio || 1, 2);
	let frame = 0;
	let previous = 0;
	let clock = 0;
	let isDestroyed = false;
	let slowFrames = 0;

	function step(dt: number): boolean {
		clock += dt;
		let isMoving = false;
		const settle = (value: number, goal: number, rate: number) => {
			if (Math.abs(value - goal) < 0.0015) return goal;
			isMoving = true;
			return reducedMotion ? goal : approach(value, goal, rate, dt);
		};

		if (target) {
			shown ??= { ...target, color: [...target.color] };
			const from = shown;
			const to = target;
			shown = {
				color: from.color.map((value, i) => settle(value, to.color[i], 5)) as Rgb,
				opacity: settle(from.opacity, to.opacity, 6),
				haze: settle(from.haze, to.haze, 6),
				legs: settle(from.legs, to.legs, 6)
			};
		}
		shownBackground = targetBackground.map(
			(color, i) => color.map((value, j) => settle(shownBackground?.[i]?.[j] ?? value, value, 4)) as Rgb
		);
		shownDark = settle(shownDark, targetDark, 4);

		// Petits pas fixes : le ressort reste stable même si une image est en retard.
		const steps = Math.max(1, Math.ceil(dt / 0.004));
		const h = dt / steps;
		for (let i = 0; i < steps; i++) {
			const acceleration = (tiltTarget - tilt) * 130 - tiltSpeed * 19;
			tiltSpeed += acceleration * h;
			tilt += tiltSpeed * h;
			slosh.xSpeed += (-slosh.x * 95 - slosh.xSpeed * 2.6 + acceleration * 0.24) * h;
			slosh.zSpeed += (-slosh.z * 82 - slosh.zSpeed * 2.9 - acceleration * 0.05) * h;
			slosh.x = Math.max(-0.42, Math.min(0.42, slosh.x + slosh.xSpeed * h));
			slosh.z = Math.max(-0.3, Math.min(0.3, slosh.z + slosh.zSpeed * h));
		}
		if (reducedMotion) {
			tilt = tiltTarget;
			tiltSpeed = slosh.x = slosh.z = slosh.xSpeed = slosh.zSpeed = 0;
		}
		const energy = Math.abs(tilt - tiltTarget) + Math.abs(tiltSpeed) + Math.abs(slosh.x) + Math.abs(slosh.z) + (Math.abs(slosh.xSpeed) + Math.abs(slosh.zSpeed)) * 0.1;
		if (energy > 0.003) isMoving = true;

		const duration = motion.reveal / 1000;
		if (pourTime < duration + 1.6) {
			isMoving = true;
			pourTime += dt;
			const progress = Math.min(1, Math.max(0, (pourTime - 0.12) / (duration - 0.12)));
			level = emptyLevel + (restingLevel - emptyLevel) * progress ** 0.72;
			stream = Math.min(1, pourTime / 0.1) * (1 - Math.max(0, Math.min(1, (pourTime - duration + 0.06) / 0.16)));
			ripple = progress < 1 ? 1 : ripple * Math.exp(-dt * 3.2);
		} else {
			level = restingLevel;
			stream = ripple = 0;
		}

		// La paroi reste mouillée là où le vin est monté, puis les larmes descendent.
		const reach = Math.min(0.42, Math.abs(tilt + slosh.x) * 0.62);
		if (reach > coat && !reducedMotion) {
			coat = reach;
			coatAge = 0;
		} else if (coat > 0) {
			coatAge += dt;
			if (coatAge > 3.5) coat = Math.max(0, coat - dt * 0.09);
			if (shown && shown.legs > 0.01) isMoving = true;
		}
		return isMoving;
	}

	function draw(samples: number) {
		if (!gl || !shown || !shownBackground?.length) return;
		const { width, height } = canvas;
		gl.viewport(0, 0, width, height);
		gl.uniform2f(at('uResolution'), width, height);
		gl.uniform3f(at('uFraming'), framing.x * width, (1 - framing.y) * height, framing.width * density);
		gl.uniform1i(at('uSamples'), samples);
		gl.uniform1f(at('uTime'), clock % 100);
		gl.uniform1f(at('uTilt'), -tilt);
		gl.uniform2f(at('uSlosh'), slosh.x, slosh.z);
		gl.uniform1f(at('uFill'), level);
		gl.uniform1f(at('uRipple'), ripple);
		gl.uniform1f(at('uStream'), stream);
		const strength = 0.5 + 2.7 * shown.opacity ** 2;
		const absorbed = shown.color.map((value) => -Math.log(Math.max(value, 0.004)));
		// Retirer la part commune aux trois couleurs évite un vin grisâtre.
		const grey = Math.min(...absorbed) * 0.3;
		gl.uniform3fv(at('uAbsorption'), absorbed.map((value) => (value - grey) * strength));
		gl.uniform3fv(at('uGlow'), shown.color.map((value) => value * 0.9 + 0.03));
		gl.uniform1f(at('uHaze'), shown.haze ** 1.3);
		gl.uniform1f(at('uLegs'), shown.legs);
		gl.uniform1f(at('uCoat'), coat);
		gl.uniform1f(at('uCoatAge'), coatAge);
		gl.uniform3fv(at('uBackground'), shownBackground.flat());
		gl.uniform1f(at('uDark'), shownDark);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	function tick(now: number) {
		frame = 0;
		if (isDestroyed) return;
		const elapsed = previous ? (now - previous) / 1000 : 1 / 60;
		previous = now;
		const isMoving = step(Math.min(elapsed, 0.05));

		// Un téléphone qui peine passe en définition réduite pendant le mouvement.
		const slowLimit = density > 1 ? 0.024 : 0.05;
		slowFrames = isMoving && elapsed > slowLimit ? slowFrames + 1 : Math.max(0, slowFrames - 0.25);
		if (slowFrames > 12) {
			slowFrames = 0;
			if (density === 1) return onTooSlow?.();
			density = Math.max(1, density - 0.35);
			applySize();
		}
		draw(isMoving ? 1 : 6);
		if (isMoving) requestFrame();
		else previous = 0;
	}

	function requestFrame() {
		if (!frame && !isDestroyed && !document.hidden) frame = requestAnimationFrame(tick);
	}

	function applySize() {
		canvas.width = Math.max(1, Math.round(size.width * density));
		canvas.height = Math.max(1, Math.round(size.height * density));
	}

	const onVisibility = () => {
		previous = 0;
		requestFrame();
	};
	document.addEventListener('visibilitychange', onVisibility);

	return {
		setAppearance({ colorHex, opacity, haze, legs }) {
			target = { color: toLinear(colorHex), opacity, haze, legs };
			requestFrame();
		},
		setBackground(palette, isDark) {
			targetBackground = palette.map(toLinear);
			targetDark = isDark ? 1 : 0;
			shownBackground ??= targetBackground;
			requestFrame();
		},
		setFraming(next) {
			framing = next;
			requestFrame();
		},
		setTilt(radians) {
			tiltTarget = Math.max(-maxTilt, Math.min(maxTilt, radians));
			requestFrame();
		},
		pour() {
			if (reducedMotion) return;
			pourTime = 0;
			level = emptyLevel;
			requestFrame();
		},
		resize(width, height) {
			size = { width, height };
			applySize();
			requestFrame();
		},
		destroy() {
			isDestroyed = true;
			cancelAnimationFrame(frame);
			document.removeEventListener('visibilitychange', onVisibility);
			textures.forEach((texture) => gl.deleteTexture(texture));
			gl.deleteBuffer(triangle);
			gl.deleteProgram(program);
		}
	};
}
