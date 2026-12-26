import type { BadgeId } from '../domain/badges.ts';
import { landPath, mapSize, regionShapes } from '../map/france.ts';
import { reliefSize } from './cap-relief.ts';

/** Teinte de la laque de chaque capsule. */
export const capLacquers: Record<BadgeId, string> = {
	regions: '#7a1620', grapes: '#4b1f5e', colors: '#e9ded0', vintages: '#15161a',
	blend: '#b4472a', aromas: '#c98a86', robes: '#1f4a35', finish: '#1c3566',
	ratings: '#5a6a2c', island: '#0f6470', evening: '#1a1012', blind: '#1a1012'
};

type Pen = CanvasRenderingContext2D;
type Emblem = (pen: Pen) => void;

const grey = (level: number) => `rgb(${level * 255} ${level * 255} ${level * 255})`;

/** Un galbe : plus haut au centre qu'au bord. */
function bead(pen: Pen, x: number, y: number, radius: number) {
	const light = pen.createRadialGradient(x, y, 0, x, y, radius);
	for (let i = 0; i <= 8; i++) light.addColorStop(i / 8, grey(0.35 + 0.65 * Math.sqrt(1 - (i / 8) ** 2)));
	pen.fillStyle = light;
	pen.beginPath();
	pen.arc(x, y, radius, 0, 7);
	pen.fill();
}
function shape(pen: Pen, path: string) {
	pen.fill(new Path2D(path));
}
function glass(pen: Pen) {
	pen.fillStyle = grey(1);
	shape(pen, 'M-.23 -.42C-.31 -.08 -.24 .1 -.035 .13L-.028 .37C-.05 .4 -.17 .4 -.17 .44L.17 .44C.17 .4 .05 .4 .028 .37L.035 .13C.24 .1 .31 -.08 .23 -.42Z');
	pen.fillStyle = grey(0);
	shape(pen, 'M-.195 -.38C-.215 -.3 -.225 -.24 -.226 -.18C-.08 -.13 .08 -.24 .226 -.18C.225 -.24 .215 -.3 .195 -.38Z');
}
function word(pen: Pen, text: string, size: number, x: number, y: number, style = '') {
	pen.font = `${style} 500 ${size}px "Newsreader Variable", Georgia, serif`;
	pen.textAlign = 'center';
	pen.textBaseline = 'alphabetic';
	pen.fillText(text, x, y);
}

const emblems: Record<BadgeId, Emblem> = {
	regions(pen) {
		pen.scale(1.06 / mapSize.width, 1.06 / mapSize.width);
		pen.translate(-mapSize.width * 0.5, -mapSize.height * 0.5);
		pen.fillStyle = grey(0.55);
		pen.fill(new Path2D(landPath), 'evenodd');
		pen.fillStyle = grey(1);
		for (const { path } of regionShapes) pen.fill(new Path2D(path), 'evenodd');
	},
	island(pen) {
		const { bounds: [left, top, right, bottom] } = regionShapes.find(({ name }) => name === 'Corse')!;
		const scale = 0.94 / (bottom - top);
		pen.scale(scale, scale);
		pen.translate(-(left + right) / 2, -(top + bottom) / 2);
		pen.beginPath();
		pen.rect(left - 5, top - 5, right - left + 10, bottom - top + 10);
		pen.clip();
		pen.fillStyle = grey(1);
		pen.fill(new Path2D(landPath), 'evenodd');
	},
	grapes(pen) {
		pen.fillStyle = grey(0.9);
		shape(pen, 'M-.02 -.3C0 -.4 .02 -.46 .1 -.5L.14 -.46C.08 -.42 .05 -.37 .05 -.3Z');
		shape(pen, 'M.05 -.36C.12 -.52 .3 -.54 .42 -.44C.36 -.3 .18 -.24 .05 -.36Z');
		[4, 5, 4, 3, 2, 1].forEach((count, row) => {
			for (let i = 0; i < count; i++) bead(pen, (i - (count - 1) / 2) * 0.17, -0.25 + row * 0.142, 0.092);
		});
	},
	colors(pen) {
		for (const angle of [0, 1, 2]) {
			pen.save();
			pen.rotate((angle * Math.PI * 2) / 3);
			const light = pen.createRadialGradient(0, -0.3, 0, 0, -0.3, 0.26);
			for (let i = 0; i <= 6; i++) light.addColorStop(i / 6, grey(0.4 + 0.6 * Math.sqrt(1 - (i / 6) ** 2)));
			pen.fillStyle = light;
			shape(pen, 'M0 -.03C-.05 -.12 -.18 -.2 -.18 -.33A.18 .18 0 0 1 .18 -.33C.18 -.2 .05 -.12 0 -.03Z');
			pen.restore();
		}
	},
	vintages(pen) {
		pen.fillStyle = grey(1);
		for (const side of [-1, 1]) {
			pen.beginPath();
			pen.roundRect(-0.3, side * 0.45 - 0.035, 0.6, 0.07, 0.03);
			pen.fill();
		}
		pen.lineWidth = 0.045;
		pen.strokeStyle = grey(1);
		pen.stroke(new Path2D('M-.23 -.41C-.23 -.14 -.04 -.1 -.04 0C-.04 .1 -.23 .14 -.23 .41M.23 -.41C.23 -.14 .04 -.1 .04 0C.04 .1 .23 .14 .23 .41'));
		pen.fillStyle = grey(0.8);
		shape(pen, 'M-.16 -.2C-.06 -.23 .06 -.17 .16 -.2C.12 -.11 .03 -.08 0 0C-.03 -.08 -.12 -.11 -.16 -.2ZM0 .16C.07 .2 .18 .27 .2 .4L-.2 .4C-.18 .27 -.07 .2 0 .16Z');
	},
	blend(pen) {
		pen.lineWidth = 0.085;
		for (const angle of [0, 1, 2]) {
			const turn = (angle * Math.PI * 2) / 3 - Math.PI / 2;
			const [x, y] = [Math.cos(turn) * 0.19, Math.sin(turn) * 0.19 + 0.04];
			pen.strokeStyle = grey(0);
			pen.lineWidth = 0.13;
			pen.beginPath();
			pen.arc(x, y, 0.25, 0, 7);
			pen.stroke();
			pen.strokeStyle = grey(1);
			pen.lineWidth = 0.075;
			pen.stroke();
		}
	},
	aromas(pen) {
		for (let i = 0; i < 6; i++) {
			pen.save();
			pen.rotate((i * Math.PI) / 3);
			const light = pen.createLinearGradient(-0.15, 0, 0.15, 0);
			[0.35, 1, 0.6, 1, 0.35].forEach((level, at) => light.addColorStop(at / 4, grey(level)));
			pen.fillStyle = light;
			shape(pen, 'M0 -.1C-.12 -.16 -.19 -.34 -.1 -.45C-.06 -.5 -.02 -.47 0 -.43C.02 -.47 .06 -.5 .1 -.45C.19 -.34 .12 -.16 0 -.1Z');
			pen.restore();
		}
		bead(pen, 0, 0, 0.1);
	},
	robes: glass,
	finish(pen) {
		pen.lineCap = 'round';
		pen.lineWidth = 0.07;
		pen.strokeStyle = grey(1);
		pen.beginPath();
		for (let i = 0; i <= 90; i++) {
			const x = i / 90;
			pen.lineTo(-0.48 + x * 0.96, -Math.sin(x * 21) * 0.4 * (1 - x) ** 1.1);
		}
		pen.stroke();
	},
	ratings(pen) {
		pen.fillStyle = grey(1);
		word(pen, '1', 0.62, -0.25, 0.08);
		word(pen, '5', 0.62, 0.23, 0.36);
		pen.lineWidth = 0.05;
		pen.strokeStyle = grey(0.8);
		pen.beginPath();
		pen.moveTo(0.16, -0.4);
		pen.lineTo(-0.16, 0.4);
		pen.stroke();
	},
	evening(pen) {
		for (const side of [-1, 1]) {
			pen.save();
			pen.translate(side * 0.23, 0.04);
			pen.rotate(side * 0.3);
			pen.scale(0.82, 0.82);
			glass(pen);
			pen.restore();
		}
	},
	blind(pen) {
		pen.fillStyle = grey(1);
		word(pen, '?', 1.1, 0, 0.36);
	}
};

/** Le nom court la rainure, comme sur une vraie plaque de muselet. */
function inscribe(pen: Pen, text: string) {
	pen.fillStyle = grey(0.85);
	pen.font = '800 0.122px "Urbanist Variable", sans-serif';
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	const letters = [...text.toUpperCase()];
	const widths = letters.map((letter) => pen.measureText(letter).width + 0.026);
	const arc = widths.reduce((sum, width) => sum + width, 0) / 0.69;
	let turn = -arc / 2;
	letters.forEach((letter, index) => {
		const half = widths[index] / 0.69 / 2;
		turn += half;
		pen.save();
		pen.rotate(turn);
		pen.fillText(letter, 0, -0.69);
		pen.restore();
		turn += half;
	});
	// Un filet ferme le cercle, de la fin du nom à son début.
	pen.strokeStyle = grey(0.8);
	pen.lineWidth = 0.02;
	pen.beginPath();
	pen.arc(0, 0, 0.69, arc / 2 + 0.12 - Math.PI / 2, Math.PI * 1.5 - arc / 2 - 0.12);
	pen.stroke();
}

/** Dessine le motif en niveaux de gris : blanc = le plus haut. */
export function drawEmblem(id: BadgeId, title: string): HTMLCanvasElement {
	const canvas = Object.assign(document.createElement('canvas'), { width: reliefSize, height: reliefSize });
	const pen = canvas.getContext('2d', { willReadFrequently: true })!;
	pen.fillRect(0, 0, reliefSize, reliefSize);
	pen.translate(reliefSize / 2, reliefSize / 2);
	pen.scale(reliefSize / 2, reliefSize / 2);
	pen.save();
	pen.scale(1.06, 1.06);
	emblems[id](pen);
	pen.restore();
	inscribe(pen, title);
	return canvas;
}
