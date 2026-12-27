import { motion } from '../design/tokens.ts';
import type { RobeAppearance } from '../domain/robe.ts';
import { getGlassRenderer } from './glass-renderer.ts';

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
	/** Remplit le verre, de 0 (vide) à 1. Sans cet appel, il est servi normalement. */
	setFill(ratio: number): void;
	pour(): void;
	/** Fait tourner le vin : la paroi se mouille et les larmes descendent. */
	swirl(): void;
	resize(width: number, height: number): void;
	destroy(): void;
}

type Rgb = [number, number, number];

const maxTilt = 0.6;
const restingLevel = 1.4;
const emptyLevel = 1.0;
const fullLevel = 1.78;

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

/** Ce que l'appareil a montré qu'il supporte, retenu d'un écran à l'autre. */
const device = { maxDensity: 2, isTooSlow: false };

/** Lève une erreur si le téléphone ne sait pas dessiner le verre : l'appelant affiche alors une photo. */
export function createGlassScene(
	canvas: HTMLCanvasElement,
	{ reducedMotion, onUnavailable }: { reducedMotion: boolean; onUnavailable?: () => void }
): GlassScene {
	if (device.isTooSlow) throw new Error('Appareil trop lent');
	const renderer = getGlassRenderer();
	const surface = canvas.getContext('2d', { alpha: false });
	if (!surface) throw new Error('Surface de dessin indisponible');
	const stopWatching = renderer.onLost(() => onUnavailable?.());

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
	let levelTarget: number | undefined;
	let ripple = 0;
	let stream = 0;
	let pourTime = Infinity;
	let coat = 0;
	let coatAge = 0;

	let size = { width: 1, height: 1 };
	let density = Math.min(devicePixelRatio || 1, device.maxDensity);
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
			level = emptyLevel + ((levelTarget ?? restingLevel) - emptyLevel) * progress ** 0.72;
			stream = Math.min(1, pourTime / 0.1) * (1 - Math.max(0, Math.min(1, (pourTime - duration + 0.06) / 0.16)));
			ripple = progress < 1 ? 1 : ripple * Math.exp(-dt * 3.2);
		} else {
			const goal = levelTarget ?? restingLevel;
			const missing = goal - level;
			level = settle(level, goal, 4.5);
			// Le vin tombe tant que le verre monte, puis la surface se calme.
			stream = reducedMotion ? 0 : settle(stream, missing > 0.03 ? 1 : 0, 16);
			ripple = reducedMotion ? 0 : settle(ripple, Math.min(1, Math.abs(missing) * 7), 5);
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
		if (!surface || !shown || !shownBackground?.length) return;
		const { width, height } = canvas;
		const strength = 0.5 + 2.7 * shown.opacity ** 2;
		const absorbed = shown.color.map((value) => -Math.log(Math.max(value, 0.004)));
		// Retirer une part de ce qui est commun aux trois couleurs évite un vin grisâtre.
		const grey = Math.min(...absorbed) * 0.3;
		const image = renderer.render(width, height, samples, {
			uFraming: [framing.x * width, (1 - framing.y) * height, framing.width * density],
			uTime: [clock % 100],
			uTilt: [-tilt],
			uSlosh: [slosh.x, slosh.z],
			uFill: [level],
			uRipple: [ripple],
			uStream: [stream],
			uAbsorption: absorbed.map((value) => (value - grey) * strength),
			uGlow: shown.color.map((value) => value * 0.9 + 0.03),
			uHaze: [shown.haze ** 1.3],
			uLegs: [shown.legs],
			uCoat: [coat],
			uCoatAge: [coatAge],
			uBackground: shownBackground.flat(),
			uDark: [shownDark]
		});
		// Le moteur dessine dans le coin bas gauche de son image, plus grande que la nôtre.
		surface.drawImage(image, 0, image.height - height, width, height, 0, 0, width, height);
	}

	function tick(now: number) {
		frame = 0;
		if (isDestroyed) return;
		const elapsed = previous ? (now - previous) / 1000 : 1 / 60;
		previous = now;
		const isMoving = step(Math.min(elapsed, 0.05));

		// Un téléphone qui peine perd de la définition, puis le verre animé.
		// 30 images par seconde est un rythme normal : c'est celui d'un téléphone en économie d'énergie.
		const slowLimit = density > 1 ? 0.042 : 0.06;
		slowFrames = isMoving && elapsed > slowLimit ? slowFrames + 1 : Math.max(0, slowFrames - 0.25);
		if (slowFrames > 12) {
			slowFrames = 0;
			if (density > 1) {
				density = Math.max(1, density * 0.7);
				device.maxDensity = density;
				applySize();
			} else {
				device.isTooSlow = true;
				return onUnavailable?.();
			}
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
			// Premier décor : le verre apparaît déjà dans la bonne lumière.
			if (!shownBackground) {
				shownBackground = targetBackground;
				shownDark = targetDark;
			}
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
		setFill(ratio) {
			// Premier réglage : le verre apparaît déjà au bon niveau.
			const isFirst = levelTarget === undefined;
			levelTarget = emptyLevel + (fullLevel - emptyLevel) * ratio;
			if (isFirst) level = levelTarget;
			requestFrame();
		},
		pour() {
			if (reducedMotion) return;
			pourTime = 0;
			level = emptyLevel;
			requestFrame();
		},
		swirl() {
			coat = 0.3;
			coatAge = reducedMotion ? 2.5 : 0;
			if (!reducedMotion) {
				slosh.xSpeed += 2.6;
				slosh.zSpeed += 2.1;
			}
			requestFrame();
		},
		resize(width, height) {
			size = { width, height };
			applySize();
			// Changer la taille efface l'image : on redessine avant que l'écran ne s'affiche.
			draw(1);
			requestFrame();
		},
		destroy() {
			isDestroyed = true;
			cancelAnimationFrame(frame);
			document.removeEventListener('visibilitychange', onVisibility);
			stopWatching();
		}
	};
}
