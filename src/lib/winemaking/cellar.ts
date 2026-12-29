import type { WinemakingScene, WineStyle } from '../domain/library.ts';
import { Brush, type Matter } from './brush.ts';
import { clamp, ease } from './matter.ts';
import { createStation, floor, vesselOf, type Station } from './stations.ts';

/**
 * La cave, dessinée à la définition exacte de l'écran. Les postes se suivent de gauche à droite sur le même sol,
 * reliés par une conduite : faire défiler les étapes, c'est marcher le long de la cave.
 */
const matters: Record<WineStyle, Matter> = {
	red: { skin: '#3E0F1E', juice: '#E0A79B', wine: '#6E1A20', speck: '#C99A8B', onWine: '#ffffff' },
	white: { skin: '#B7B457', juice: '#EFE4AE', wine: '#E3C966', speck: '#8A6D49', onWine: '#000000' },
	rose: { skin: '#3E0F1E', juice: '#F3D9CB', wine: '#E48F86', speck: '#A5604F', onWine: '#000000' }
};
const span = 360;
const tall = 300;

/** Où se tient chaque étape : deux étapes de la même cuve partagent leur poste. */
export function placesOf(scenes: readonly WinemakingScene[]): number[] {
	let place = 0;
	return scenes.map((scene, index) => (index && vesselOf(scene) !== vesselOf(scenes[index - 1]) ? ++place : place));
}

export interface Cellar {
	/** Les étapes de cette couleur. */
	show(style: WineStyle, scenes: readonly WinemakingScene[]): void;
	/** Où en est la lecture : 2,5 est à mi-chemin de la troisième étape et de la quatrième. */
	goTo(progress: number): void;
	resize(width: number, height: number): void;
	touch(x: number, y: number): void;
	destroy(): void;
}

export function createCellar(canvas: HTMLCanvasElement, { reducedMotion }: { reducedMotion: boolean }): Cellar {
	const ctx = canvas.getContext('2d')!;
	let style: WineStyle = 'red';
	let scenes: readonly WinemakingScene[] = [];
	let places: number[] = [];
	let stations: (Station | undefined)[] = [];
	let entered: (WinemakingScene | undefined)[] = [];
	let progress = 0;
	let camera = 0;
	let size = { width: 1, height: 1, density: 1 };
	let appearing = 1;
	let frame = 0;
	let previous = 0;
	let late = 0;

	/** La règle des étapes borde l'écran à droite : la cave lui laisse sa place. */
	const scale = () => Math.min((size.width - 28) / span, size.height / tall);
	const top = () => (size.height - tall * scale()) * 0.86;
	const middle = () => size.width / 2 - 5;
	const stride = () => Math.max(span + 60, size.width / scale() + 30);
	const cameraGoal = () => {
		const from = clamp(Math.floor(progress), 0, scenes.length - 1);
		const to = Math.min(scenes.length - 1, from + 1);
		return places[from] + (places[to] - places[from]) * ease(progress - from);
	};
	/** Le poste d'une étape, prêt : il n'existe que lorsqu'on s'en approche. */
	function ready(place: number) {
		const current = clamp(Math.round(progress), 0, scenes.length - 1);
		const index = places[current] === place ? current : places.indexOf(place) + (place < places[current] ? places.filter((at) => at === place).length - 1 : 0);
		const scene = scenes[index];
		if (!stations[place]) {
			stations[place] = createStation(scene, style);
			entered[place] = scene;
			// La matière a déjà pris sa place quand on arrive.
			for (let tick = 0; tick < (reducedMotion ? 260 : 40); tick++) stations[place]!.step();
		} else if (entered[place] !== scene) {
			stations[place]!.enter(scene);
			entered[place] = scene;
			if (reducedMotion) for (let tick = 0; tick < 260; tick++) stations[place]!.step();
		}
		return stations[place]!;
	}
	const visible = () => places.filter((place, index) => places.indexOf(place) === index && Math.abs(place - camera) < 0.98);

	function draw() {
		const { width, height, density } = size;
		const zoom = scale();
		ctx.setTransform(density, 0, 0, density, 0, 0);
		ctx.clearRect(0, 0, width, height);
		if (!scenes.length) return;
		ctx.lineCap = ctx.lineJoin = 'round';
		ctx.globalAlpha = appearing;
		const brush = new Brush(ctx, matters[style]);
		ctx.translate(middle(), top());
		ctx.scale(zoom, zoom);
		const reach = width / zoom / 2 + 14;
		// Le sol, d'un bout à l'autre.
		brush.line(`M${-reach} ${floor}H${reach}`, 2.4);
		for (const place of visible()) {
			ctx.save();
			ctx.translate((place - camera) * stride() - span / 2, 0);
			ready(place).draw(brush);
			ctx.restore();
		}
	}
	function loop(now: number) {
		frame = requestAnimationFrame(loop);
		late = Math.min(0.08, late + (previous ? (now - previous) / 1000 : 0));
		previous = now;
		if (!scenes.length) return;
		while (late >= 1 / 60) {
			late -= 1 / 60;
			camera += (cameraGoal() - camera) * 0.16;
			appearing = Math.min(1, appearing + 0.05);
			for (const place of visible()) ready(place).step();
		}
		draw();
	}
	if (!reducedMotion) frame = requestAnimationFrame(loop);

	return {
		show(nextStyle, nextScenes) {
			const isSameLine = nextStyle === style && nextScenes.length === scenes.length;
			const changed = nextScenes.map((scene, index) => scene !== scenes[index]);
			if (isSameLine && !changed.includes(true)) return;
			style = nextStyle;
			scenes = nextScenes;
			places = placesOf(scenes);
			stations = [];
			entered = [];
			camera = cameraGoal();
			appearing = reducedMotion ? 1 : 0;
			if (reducedMotion) draw();
		},
		goTo(next) {
			progress = next;
			if (!reducedMotion || !scenes.length) return;
			camera = places[clamp(Math.round(progress), 0, scenes.length - 1)];
			draw();
		},
		resize(width, height) {
			const density = Math.min(3, devicePixelRatio || 1);
			size = { width, height, density };
			canvas.width = Math.round(width * density);
			canvas.height = Math.round(height * density);
			draw();
		},
		touch(x, y) {
			const zoom = scale();
			const place = places[clamp(Math.round(progress), 0, scenes.length - 1)];
			stations[place]?.touch((x - middle()) / zoom + span / 2, (y - top()) / zoom);
		},
		destroy: () => cancelAnimationFrame(frame)
	};
}
