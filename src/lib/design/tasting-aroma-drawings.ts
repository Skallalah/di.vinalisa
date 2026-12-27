import type { AromaDrawing } from './aroma-drawings.ts';
import { circle, each, ellipse, leaf, petals, ray, step, tones } from './aroma-shapes.ts';

/** Les arômes détaillés de l'étape « Les arômes », dessinés comme les premiers : un trait fin, une tache décalée. */

/** Une tache et son trait. `line` complète le contour de la tache. */
const draw = (colorHex: string, tint: string, line = ''): AromaDrawing => ({ colorHex, tint, line: tint + line });

type Spot = readonly [x: number, y: number];
const balls = (spots: readonly Spot[], r: number) => each(spots, ([x, y]) => circle(x, y, r));
const leaves = (list: readonly (readonly [x: number, y: number, degrees: number, length: number, width: number])[]) =>
	each(list, ([x, y, degrees, length, width]) => leaf(x, y, degrees, length, width));
const veins = (list: readonly (readonly [x: number, y: number, degrees: number, length: number, width: number])[]) =>
	each(list, ([x, y, degrees, length]) => ray(x, y, degrees, length * 0.72));
/** Des feuilles par paires le long d'une tige droite, de plus en plus petites vers le haut. */
const pairs = (x: number, bottom: number, top: number, count: number, length: number, width: number, degrees = 58) =>
	Array.from({ length: count }, (_, index) => {
		const y = bottom + ((top - bottom) * index) / (count - 1);
		const size = 1 - (index / count) * 0.45;
		return [[x, y, degrees, length * size, width * size], [x, y, -degrees, length * size, width * size]] as const;
	}).flat();
const dots = (spots: readonly Spot[]) => each(spots, ([x, y]) => `M${x} ${y}h.1`);

const cherries = circle(14, 34, 9.5) + circle(34.5, 32, 9.5);
const raspberry: Spot[] = [[16, 21], [24, 19.5], [32, 21], [12.5, 27.5], [20, 27], [28, 27], [35.5, 27.5], [16, 34], [24, 34], [32, 34], [20, 40], [28, 40]];
const strawberry = 'M24 44C14 39 6.500 29 8.500 20.500c1.200-5 6.500-6.500 15.500-6.500s14.300 1.500 15.500 6.500C41.500 29 34 39 24 44z';
const currants: Spot[] = [[18, 13], [30, 16], [16, 24], [28, 27], [18, 35], [29, 38]];
const blackcurrants: Spot[] = [[16, 18], [31, 20], [22, 30], [35, 33], [15, 38]];
const blackberry: Spot[] = [[18, 17], [26, 15.5], [33, 19], [14, 24], [22, 23.5], [30, 26], [37, 27], [17, 31], [25, 32], [33, 34], [21, 39], [28, 41]];
const blueberries = circle(15.5, 31, 11) + circle(34, 34, 9) + circle(30, 15, 9.5);
const plum = 'M24 12c-9 0-16.500 7-16.500 17S15 45 24 45s16.500-6 16.500-16S33 12 24 12z';
const smallPlum = (x: number, y: number) => ellipse(x, y, 9.5, 11);
const banana = 'M9 9c-1.500 14 6 28 21 32 5 1.300 9 .5 12-2-1-2-2.500-3-5-3.500C25.500 33 17.500 23 15.500 9c-2-1.500-4.500-1.500-6.500 0z';
const secondBanana = 'M15.500 9C22 12 31 19 37 28c1.500 2.500 3 4.500 5 6 .8 1.700.8 3.500 0 5-1-2-2.500-3-5-3.500C25.500 33 17.500 23 15.500 9z';
const fig = 'M24 8c-1 6-4 9-8 13-4 4-7 7.500-7 12 0 7 6.500 11 15 11s15-4 15-11c0-4.500-3-8-7-12-4-4-7-7-8-13z';
const quince = 'M25 12c4-1.500 10-.5 12.500 4 3 5 4 12 1 18-3.500 7-9 9.500-15 9.500S11 41 9 34c-1.800-6 0-10.500 3.500-14C16 16.500 20 14 25 12z';
const apricot = 'M24 13C14 8.500 6.500 15.500 6.500 25.500S15 44 24 44s17.500-8.500 17.500-18.500S34 8.500 24 13z';
const almond = (x: number, y: number, degrees: number, size: number) => leaf(x, y, degrees, size, size * 0.34, 0.4);
const walnut = 'M24 7c10 0 17 7 17 18S34 43 24 43 7 36 7 25 14 7 24 7z';
const jar = 'M12 17h24c2.500 2 3.500 4 3.500 7v14c0 3.500-2 5.500-5.500 5.500H14c-3.500 0-5.500-2-5.500-5.500V24c0-3 1-5 3.500-7z';
const prune = 'M10 20c5-9 17-13 26-7 7 5 6.500 15 1 22-6 7.500-17 9-24 3.500C7 33.500 7 26 10 20z';
const raisins = [ellipse(16, 17, 9, 7), ellipse(33, 24, 8.5, 9), ellipse(18, 36, 10, 7)].join('');
const date = 'M13 37C6 29 9 15 20 9c9-4.500 18-1 19.500 7.500C41 26 34 37 25 40.500c-5 2-9 .5-12-3.500z';
const slicedCitrus = (r: number, rind: number, parts: number) =>
	circle(24, 24, r) + circle(24, 24, r - rind) + each(Array.from({ length: parts }), (_, index) => ray(24, 24, (index * 360) / parts, r - rind));
const mandarin = 'M24 15c-11 0-18 5.500-18 14s7 15 18 15 18-6.500 18-15-7-14-18-14z';
const wedge = 'M5 19c3 13 13 21 26 20 4-.3 8-1.500 12-4C36 16 22 10 5 19z';
const litchi = circle(17, 31, 12) + circle(34, 20, 9.5);
const passion = circle(24, 25, 18.5);
const seeds = each(Array.from({ length: 9 }), (_, index) => {
	const { x, y } = step(24, 25, index * 40, 7.5);
	return leaf(x, y, index * 40, 4.5, 1.6);
});

const peony = petals(24, 24, 7, 20, 10, 0.88);
const iris =
	'M24 24C15 22 13 12 24 4c11 8 9 18 0 20zM24 24c-5-6-15-6-18 2-2 6 2 11 7 12 2-6 6-10 11-14zM24 24c5-6 15-6 18 2 2 6-2 11-7 12-2-6-6-10-11-14zM24 24c-4 5-4 12 0 17 4-5 4-12 0-17z';
const mimosa: Spot[] = [[13, 12], [24, 9], [33, 15], [19, 21], [29, 25], [14, 31], [25, 35]];
const trumpet = 'M21 41c1-8 0-14-5-19-4-4-6-9-4-14 5 1 8 3 10 7 2-4 5-7 10-8 2 6 0 11-3 15-4 5-5 11-4.500 19z';
const broom = [[16, 14], [30, 11], [14, 27], [32, 24], [23, 37]] as const;
const broomFlowers = each(broom, ([x, y]) => `M${x} ${y}c-6-1-8-5-6-8 4-1 6 2 6 8zM${x} ${y}c6-1 8-5 6-8-4-1-6 2-6 8zM${x} ${y}c-3 1-4 4-2 6.500 3 1 5-.5 5-2.500 0-2-1-3.500-3-4z`);
const lily = [leaf(24, 27, 0, 23, 6), leaf(24, 27, 62, 20, 5.5), leaf(24, 27, -62, 20, 5.5), leaf(24, 27, 132, 19, 5), leaf(24, 27, -132, 19, 5)].join('');
const daisy = each(Array.from({ length: 12 }), (_, index) => leaf(step(24, 24, index * 30, 7).x, step(24, 24, index * 30, 7).y, index * 30, 13, 3.4, 0.7));

const thyme = [...pairs(24, 38, 16, 4, 11, 3.6), [24, 12, 0, 8, 3] as const];
const rosemary = [...pairs(24, 38, 17, 4, 19, 1.8, 46), [24, 14, 0, 11, 1.8] as const];
const gum = [[22, 12, 150, 26, 5.5], [24, 14, 205, 27, 5.5], [27, 10, 118, 19, 4.5]] as const;
const mint = [...pairs(24, 36, 17, 3, 18, 7.5, 66), [24, 14, 0, 11, 4.5] as const];
const verbena = [...pairs(24, 37, 18, 3, 23, 4, 46), [24, 17, 0, 14, 3.4] as const];
const balm = 'M24 43C10 40 5 29 9 19c1.500 0 2.500-.5 3-2 1.500 0 2.500-1 3-2.500 1.500 0 2.500-1 3-3 3-.5 4.500-3 6-7 1.500 4 3 6.500 6 7 .5 2 1.500 3 3 3 .5 1.500 1.500 2.500 3 2.500.5 1.500 1.500 2 3 2 4 10-1 21-15 24z';
const sage = [[23, 44, -28, 36, 7], [25, 44, 26, 38, 7.5]] as const;
const starAnise = each(Array.from({ length: 8 }), (_, index) => leaf(step(24, 24, index * 45, 3).x, step(24, 24, index * 45, 3).y, index * 45, 18, 5, 0.5));
const parsley = (x: number, y: number, s: number) =>
	`M${x} ${y}c${-3 * s}-${2 * s} ${-8 * s}-${s} ${-9 * s}-${5 * s} ${2 * s}-${1.5 * s} ${1.5 * s}-${4 * s} ${4 * s}-${5 * s} ${s}-${2.5 * s} ${3 * s}-${2.5 * s} ${5 * s}-${4 * s} ${2 * s} ${1.5 * s} ${4 * s} ${1.5 * s} ${5 * s} ${4 * s} ${2.5 * s} ${s} ${2 * s} ${3.5 * s} ${4 * s} ${5 * s} ${-s} ${4 * s} ${-6 * s} ${3 * s} ${-9 * s} ${5 * s}z`;

const pepper = 'M24 15c-3-3-7-3.500-10.500-1.500C8 16.500 8 23 9.500 29c1.300 6 4 13 8.500 14 2.500.5 4-1 6-1s3.500 1.500 6 1c4.500-1 7.200-8 8.500-14 1.500-6 1.500-12.500-4-15.500C31 11.500 27 12 24 15z';
const sheaf = 'M12 6c3 7 6 12 8.500 17h7C30 18 33 13 36 6M20.500 27C18 33 14 38 11 43h26c-3-5-7-10-9.500-16z';
const boxwood = [...pairs(24, 38, 17, 4, 15, 6.5, 62), [24, 15, 0, 11, 4.5] as const];
const bud = 'M23 44c-1-7-6-9-6-17 0-9 5-15 9-22 4 7 8 13 7 21-1 8-6 10-6 18z';
const truffle = 'M9 20c1-5 5-6 8-9 4-3 9-2 13-1 5 1 8 5 9.500 9 2 4 2 9 0 13-2 5-6 8-11 9-5 1.500-11 1.500-15-2-5-4-7-12-4.500-19z';
const mapleLeaf = 'M23 38c-5 .5-9 .5-12-1 1-2 1-3-1-5-2.500-2-5-3.500-6-6 3-.5 4-1.500 3.500-4C7 19 7 17 7.500 15c3 1.500 5 1.500 7 .5-.5-3 .5-5 2.500-7.500 2 1.500 3 1.500 4.500-.5C23 5.500 24.500 4 27 3c.5 3 1.500 4.500 4 5 2.500.3 4.500 1.500 6 3-2 2-2 4-.5 6 2.500.5 5 1.500 7 3.500-2 1.500-3 3-2.500 5.500.3 2.500-.5 5-2 7-2.500-1-4.500-.5-6 1.500-3 2.500-6 3.500-10 3.500z';
const fernLeaves = [...pairs(24, 38, 12, 6, 19, 3, 68), [24, 12, 0, 8, 2.2] as const];
const ivy = 'M24 40c-2-4-6-6-11-5.500-1-4 .5-7 3-8.500-4 0-8-1.500-11-5 3-3.500 7-4 11.500-2.500C17 13 19.500 8 24 4c4.500 4 7 9 7.500 14.500C36 17 40 17.500 43 21c-3 3.500-7 5-11 5 2.500 1.500 4 4.500 3 8.500-5-.5-9 1.500-11 5.500z';

const peppercorns = circle(15, 18, 9) + circle(33, 17, 7.5) + circle(29, 34, 9.5) + circle(12, 37, 6);
const cinnamon = 'M7 33L33 5c2-2 5-2 7 0s2 4.500 0 6.500L14 40c-2 2-5 2-7 0s-2-5 0-7z';
const nutmeg = 'M24 7c10 0 16 8 16 18s-6 17-16 17S8 35 8 25 14 7 24 7z';
const liquorice = 'M6 15l28-9c3-1 5.500.5 6 3s-.5 4-3 5L9 23c-2.500.8-4.500 0-5-2.500S3.500 16 6 15zM12 31l26-6c3-.5 5 1 5 3.500S42 33 39.500 33.500L14 40c-2.500.5-5-.5-5.500-3S9.500 31.500 12 31z';
const clove = 'M24 17c4 0 7-3 7-7 0-3.500-3-6-7-6s-7 2.500-7 6c0 4 3 7 7 7zM11 14c4-1 8 1 9.500 4.500h7C29 15 33 13 37 14c0 4-2 7.500-6.500 9.500L28 41c-1 3-7 3-8 0l-2.500-17.500C13 21.500 11 18 11 14z';
const paprika = 'M35 13c4 3 5 9 2 15C33 37 22 43 8 43c-1.500 0-2-1.500-.5-2C16 38 21 33 22 26c.7-6 2-11 6-13 2-1 5-1.300 7 0z';

const drop = 'M24 4c7 10 12.500 17 12.500 25 0 8-5.500 14-12.500 14s-12.500-6-12.500-14C11.500 21 17 14 24 4z';
const oakLeaf = 'M24 40c-4 0-7-1.500-7-5-5 0-8-2.500-7-7 1-2 2.500-3 4.500-3-4-2-5-6-2.500-9.500 2-2 4-2 6-1-1-5 1.500-9 6-10.500 4.500 1.500 7 5.500 6 10.500 2-1 4-1 6 1 2.500 3.500 1.500 7.500-2.500 9.500 2 0 3.500 1 4.500 3 1 4.500-2 7-7 7 0 3.500-3 5-7 5z';
const conifer = 'M24 3l8 11h-4l8 10h-5l9 12H8l9-12h-5l8-10h-4z';
const cone = 'M24 4c8 5 13 13 13 22 0 10-6 17-13 17S11 36 11 26c0-9 5-17 13-22z';
const sandal = 'M6 16c0-5 8-9 18-9s18 4 18 9v17c0 5-8 9-18 9S6 38 6 33z';
const hexagon = (x: number, y: number, r: number) =>
	`${each([0, 60, 120, 180, 240, 300], (degrees, index) => { const spot = step(x, y, degrees, r); return `${index ? 'L' : 'M'}${spot.x.toFixed(1)} ${spot.y.toFixed(1)}`; })}z`;
const comb = each([[24, 24], [24 - 8.7, 9], [24 + 8.7, 9], [24 - 17.4, 24], [24 + 17.4, 24], [24 - 8.7, 39], [24 + 8.7, 39]] as const, ([x, y]) => hexagon(x, y, 8.8));

const toast = 'M10 21c-4-2-5-7-2-10.500C11 6 17 5 24 5s13 1 16 5.500c3 3.500 2 8.500-2 10.500v18c0 2.500-1 4-4 4H14c-3 0-4-1.500-4-4z';
const tobacco = 'M24 45C11 38 6 26 10 15c2-6 7-9 14-12 7 3 12 6 14 12 4 11-1 23-14 30z';
const smoke = 'M16 44c-8-6-6-13 0-18s6-9 1-14c8 1 12 7 9 13-2 5-6 8-3 13 1.500 2.500 1 4.500-1 6zM30 44c7-5 6-10 2-15-3-4-3-8 1-12-1 6 2 8 5 12 4 6 1 12-3 15z';
const bean = (x: number, y: number, degrees: number, length: number) => leaf(x, y, degrees, length, length * 0.36, 0.5);
const pod = 'M34 5c6 5 8 14 4 23-4 8-12 14-22 15-4 .3-7-.5-9-2.500C5 30 9 19 17 12c5-4.500 11-7.500 17-7z';
const candy = 'M14 16h20c2.500 0 4 1.500 4 4v9c0 2.500-1.500 4-4 4H14c-2.500 0-4-1.500-4-4v-9c0-2.500 1.500-4 4-4z';
const wrapper = 'M10 21L3 14l-1 9 2 2-2 2 1 8 7-7zM38 21l7-7 1 9-2 2 2 2-1 8-7-7z';
const baguette = 'M5 36C10 25 22 12 36 6c3.500-1.500 6.500 0 7.500 2.500s0 5-2 7.500C33 28 22 38 11 43c-3 1.300-5 .5-6-1.500s-1-3.500 0-5.500z';
const creamPot = 'M9 22h26l-2.500 17c-.4 2.500-2 4-4.500 4H16c-2.500 0-4-1.500-4.500-4z';
const swirl = 'M11 22c-3-4 0-8 5-8-1-4 3-7 7-5 1-3 0-4-1-6 5 1 7 5 6 8.500 5-.5 8 3 6 6.500 1 1.500 1.500 2.500 1 4z';
const praline = 'M8 26c0-10 7-17 16-17s16 7 16 17z';
const praline2 = 'M6 26h36l-4 14c-.6 2-2 3-4 3H14c-2 0-3.400-1-4-3z';
const marzipan = 'M5 22l24-9 14 7v13L19 43 5 35z';

const pencil = 'M8 40l3-11L32 7c1.500-1.500 4-1.500 5.500 0l3.500 3.500c1.500 1.500 1.500 4 0 5.500L19 37z';
const chalk = 'M7 29L30 8c2-2 5-1.500 7.500 1s3 5.500 1 7.500L17 39c-2 2-5.500 1.500-8-1s-4-7-2-9z';
const barrel = 'M12 6h24c2.500 11 2.500 25 0 37H12c-2.500-12-2.500-26 0-37z';
const hide = 'M14 6c3 3 5 3.500 10 3.500S31 9 34 6c1 4 3 6 8 7-1 4-4 6-4 12s3 9 5 12c-5 0-8 1-9.500 6-3-3-6-3.500-9.500-3.500s-6.500.5-9.500 3.500C13 38 10 37 5 37c2-3 5-6 5-12s-3-8-4-12c5-1 7-3 8-7z';
const stag = 'M24 45c-3.500 0-6-3-6.500-7L15 27c-3 0-6-1.500-7.500-4.500 3.500-1 7-.5 9.500 1.500h14c2.500-2 6-2.500 9.500-1.500C39 25.500 36 27 33 27l-2.500 11c-.5 4-3 7-6.500 7z';
const fur = 'M24 3c5 5 9 5 14 5-1 6 1 9 5 13-4 5-5 9-4 15-6 0-10 2-15 8-5-6-9-8-15-8 1-6 0-10-4-15 4-4 6-7 5-13 5 0 9 0 14-5z';
const flask = 'M18 16h12c7 3 11 8 11 14.500C41 39 34 44 24 44S7 39 7 30.500C7 24 11 19 18 16z';
const steak = 'M7 24C5 14 14 6 25 6c10 0 18 6 18 15 0 8-6 9-9 13-3 5-7 9-14 9C11 43 9 33 7 24z';

export const tastingAromaDrawings: Record<string, AromaDrawing> = {
	cerise: draw(tones.red, cherries, 'M14 24.500C16 16 22 9 32 5M34 22.500C35 16 34 10 32 5M32 5c4-2 8-1.500 11 1.500-4 2.500-8 2-11-1.500zM9.500 31c.5-2 2-3 4-3.300M30 29c.5-2 2-3 4-3.300'),
	framboise: draw(tones.red, balls(raspberry, 4.7), `${leaf(24, 16, -70, 15, 3.5)}${leaf(24, 16, 70, 15, 3.5)}${leaf(24, 16, -28, 12, 3)}${leaf(24, 16, 28, 12, 3)}M24 16V4`),
	fraise: draw(tones.red, strawberry, `${leaf(24, 15, -78, 15, 3.5)}${leaf(24, 15, 78, 15, 3.5)}${leaf(24, 15, -140, 9, 3)}${leaf(24, 15, 140, 9, 3)}M24 15c0-4 1-7 3-10M15 26v2M22 28v2M32.500 26v2M18 33v2M28 34v2M23 38.500v1.500`),
	groseille: draw(tones.red, balls(currants, 5.7), `M23 3c1 14 0 28 1 41M23 9l-3 1M23.500 12l3 1.500M23.500 20l-3 1.500M23.500 23l2 1.500M23.500 31l-2 1M24 34l2 1.500${dots([[18, 17], [30, 20], [16, 28], [28, 31], [18, 39], [29, 42]])}`),
	cassis: draw(tones.mauve, balls(blackcurrants, 7), `M27 3c-1 8-3 15-4 20M27 6c-4 1-8 3-10 5.500M26 11c2 .5 3.500 1.500 4.500 2.500M24 20c4 1 8 3 10.500 6M22.500 37c-1-.3-1.500-.3-2 0${each(blackcurrants, ([x, y]) => `M${x - 2} ${y + 5}l2-1.500 2 1.500`)}`),
	mure: draw(tones.mauve, balls(blackberry, 4.7), `${leaf(25, 12, -72, 15, 3.4)}${leaf(25, 12, 72, 15, 3.4)}M25 12c0-3 .5-5 2-8`),
	myrtille: draw(tones.mauve, blueberries, `${petals(15.5, 29, 5, 6, 2.2)}${petals(34, 33, 5, 5, 2)}${petals(30, 14, 5, 5.5, 2)}M20 21c-3-5-8-7-13-6 1 5 6 8 13 6zM11 17.500c3 0 6 1.500 9 3.500`),
	orange: draw(tones.amber, circle(24, 24, 19), `${circle(24, 24, 15.500)}${each(Array.from({ length: 8 }), (_, index) => ray(24, 24, index * 45 + 22, 15.5))}`),
	pamplemousse: draw(tones.rose, wedge, 'M10 20.500C13.500 30 21 35.500 31 35c2.500 0 5-.7 7.500-2M10 20.500C22 15 32 19 38.500 33M24 19l1.500 15.500M16 18.500l5 13.500M32 24l-1 11'),
	mandarine: draw(tones.amber, mandarin, `${leaf(25, 15, 62, 19, 5)}${ray(25, 15, 62, 14)}M24 15c0-3 0-5 1-7.500M20 17.500c1.500 1 2.500 1.500 4 1.500s2.500-.5 4-1.500${dots([[14, 28], [18, 35], [27, 38], [34, 32], [12, 34]])}`),
	'agrumes-confits': draw(tones.amber, slicedCitrus(17, 3.5, 8), 'M8 5v6M5 8h6M40 5v6M37 8h6M8 37v6M5 40h6M40 37v6M37 40h6'),
	coing: draw(tones.gold, quince, `M25 12c-1-3-.5-5.500 1-8M26 8c4-4 8.500-4 12-1.500-3 4-8 5-12 1.500zM22 43.500l1-3 2.500 1 2-1.500 1 3M14 27c-1 3-.5 6 1 8.500`),
	abricot: draw(tones.amber, apricot, 'M24 13c-4 7-4.500 17-1 26M24 13c-.3-3 .3-5.500 2-8.500M25.500 9.500c4-5 9-5.500 14-3-3 5.500-9 7-14 3z'),
	mirabelle: draw(tones.gold, smallPlum(15, 32) + smallPlum(34, 30), 'M15 21C17 14 21 8 28 5M34 19c-.5-5-2.500-10-6-14M28 5c4-2.500 9-2 13 1-4 3.500-9 3-13-1zM15 25c-2.500 4-2.500 9 0 13M34 23c-2.500 4-2.500 9 0 13'),
	litchi: draw(tones.rose, litchi, `M17 19c1-6 5-11 12-14M33 10.500c-1-2-2-4-4-5.500M29 5c4-2 8-2 12 0-4 3-8 3-12 0z${each([[11, 27], [17, 25], [23, 28], [11, 34], [17, 33], [23, 35], [17, 39], [30, 17], [36, 16], [33, 22], [39, 21]] as const, ([x, y]) => `M${x - 1.5} ${y + 1}l1.500-2 1.500 2`)}`),
	passion: draw(tones.mauve, passion, `${circle(24, 25, 14)}${seeds}`),
	prune: draw(tones.mauve, plum, 'M24 12c-6 8-7 21-2 33M24 12c0-3 .5-5 2-8M26 9c4-5 9-5.500 13.500-3-3 5-9 6.500-13.500 3zM13 24c-1.500 4-1 8 1 11'),
	banane: draw(tones.gold, banana + secondBanana, 'M9 9V5.500c2-1 4.500-1 6 0V9M12.500 14c2 12 9 21 20 25'),
	figue: draw(tones.mauve, fig, 'M24 8c0-2 .3-3.500 1.500-5M24 15c-6 6-9 11-9 17M24 15c6 6 9 11 9 17M24 15v25M19 41.500c3 1.200 7 1.200 10 0'),
	noix: draw(tones.tan, walnut, 'M24 7v36M24 14c-3-2-7-1-8 2-4 1-5 5-3 8-2 3-1 7 3 8 1 4 5 5 8 3M24 14c3-2 7-1 8 2 4 1 5 5 3 8 2 3 1 7-3 8-1 4-5 5-8 3M16 24c3 0 5 1 8 1s5-1 8-1'),
	amande: draw(tones.tan, almond(17, 42, -8, 34) + almond(30, 43, 32, 27), 'M15 36c-2-8-2-15-1-22M19 34c1-6 0-12-2-18M34 36c3-3 5-6 7-10M31 36c1-4 3-7 6-10'),
	confiture: draw(tones.red, jar, 'M10 17V8h28v9zM14 8v9M20 8v9M28 8v9M34 8v9M14 26h20v10H14zM18 31c2-2 4 2 6 0s4 2 6 0'),
	pruneau: draw(tones.mauve, prune, 'M15 22c4-5 10-8 16-7M14 28c4-4 8-5 12-5s8 0 11 3M16 34c4-3 8-4 12-3.500M22 38c3-2 6-2.500 9-2.500M35 13c1-2 3-4 5-5'),
	'raisins-secs': draw(tones.mauve, raisins, 'M10 17c3 1 5-1 8 0M16 12.500c2 1 4 0 6 1M29 20c2 2 5 1 7 3M29 27c2 0 4 2 7 1M11 36c3-1.500 5 1 8 0s4-1 6 0M16 40.500c2-1 4-.5 6-1'),
	datte: draw(tones.tan, date, 'M16 33c0-9 6-18 15-22M22 37c-1-8 5-16 13-20M36 8c1-2 3-4 5.500-5M13 26c1-3 2.500-5.500 5-8'),
	pivoine: draw(tones.rose, peony, `${petals(24, 24, 6, 13, 6.5, 0.85)}${petals(24, 24, 5, 7, 3)}`),
	iris: draw(tones.mauve, iris, 'M24 8v12M11 30c3-2 6-3.500 9-4M37 30c-3-2-6-3.500-9-4M24 41v4'),
	acacia: draw(tones.linen, balls(mimosa, 5), `M24 45c0-6 1-12-1-19M23.500 31l-5-1M24 38l-6-3M22 26l-2-1M25 30l2-2M18 16l4 5${leaf(26, 45, 48, 17, 3.5)}`),
	chevrefeuille: draw(tones.linen, trumpet, `M22 15c0 4-.5 7-2 10M27 4l1-1.500M22 15l-6-9M22 15l4-12M22 15l9-6${leaf(22, 42, 68, 19, 5)}${leaf(22, 42, -68, 17, 5)}`),
	tilleul: draw(tones.olive, leaf(12, 5, 142, 42, 6), `M12 5l24 32M22 18c-2 6-4 9-7 12M22 18c0 7 0 12 1 17${petals(14, 34, 5, 6, 2.5)}${petals(24, 40, 5, 6, 2.5)}`),
	genet: draw(tones.gold, broomFlowers, 'M24 46c0-12-1-22-1-32M23 30l-8-3M23.500 27l8-3M23 18l-7-4M23 15l7-4'),
	jasmin: draw(tones.linen, petals(20, 20, 5, 16, 6.5, 0.7) + petals(36, 36, 5, 10, 4, 0.7), `${circle(20, 20, 2)}${circle(36, 36, 1.300)}${leaf(18, 34, 200, 12, 4)}`),
	lys: draw(tones.linen, lily, `${ray(24, 27, 0, 16)}${ray(24, 27, 62, 13)}${ray(24, 27, -62, 13)}${ray(24, 27, 22, 14)}${ray(24, 27, -22, 14)}M24 29v16`),
	camomille: draw(tones.linen, daisy, `${circle(24, 24, 6.500)}${dots([[22, 22], [26, 22], [24, 25], [21, 26], [27, 26]])}`),
	'fleur-d-oranger': draw(tones.linen, petals(24, 19, 5, 17, 6, 0.68), `${each([0, 60, 120, 180, 240, 300], (degrees) => ray(24, 19, degrees, 5.5, 1.5))}${leaf(23, 33, -108, 18, 5)}${leaf(25, 33, 108, 18, 5)}M24 30v14`),
	thym: draw(tones.olive, leaves(thyme), 'M24 45V9'),
	romarin: draw(tones.olive, leaves(rosemary), 'M24 45V9'),
	eucalyptus: draw(tones.olive, leaves(gum), `${veins(gum)}M14 4c4 2 8 5 10 10M27 10c-1 0-3 1-4 2`),
	menthe: draw(tones.olive, leaves(mint), `${veins(mint)}M24 45V14`),
	verveine: draw(tones.olive, leaves(verbena), `${veins(verbena)}M24 45V14`),
	melisse: draw(tones.olive, balm, 'M24 46V12M24 34l-9-6M24 34l9-6M24 26l-8-6M24 26l8-6M24 19l-4-4M24 19l4-4'),
	sauge: draw(tones.olive, leaves(sage), `${veins(sage)}M17 30l-5 0M15 24l-6-1M19 32l1-6M15 21l3-5M31 31l6 0M34 25l6-1M29 31l0-6M33 22l-2-6`),
	anis: draw(tones.tan, starAnise, `${circle(24, 24, 3)}${each(Array.from({ length: 8 }), (_, index) => ray(24, 24, index * 45, 16, 8))}`),
	coriandre: draw(tones.olive, parsley(24, 24, 1.35) + parsley(12, 38, 0.8) + parsley(37, 38, 0.8), 'M24 24v22M24 44c-4-1-8-3-12-6M24 44c5-1 9-3 13-6M24 24v-9M24 21l-6-4M24 21l6-4'),
	'poivron-vert': draw(tones.olive, pepper, 'M24 15c-1-4-.5-7 2-11M18 13c-3 9-2 20 2 29M30 13c3 9 2 20-2 29M19 12c1.500 2 3 3 5 3s3.500-1 5-3'),
	foin: draw(tones.gold, sheaf, 'M20 23h8v4h-8zM17 6l5 17M22 5l1.500 18M27 5l-2 18M31 6l-5 17M22 27l-5 16M24 27v16M26 27l5 16'),
	'herbe-coupee': draw(tones.olive, [leaf(16, 43, -22, 30, 3.5), leaf(20, 43, -6, 39, 3.5), leaf(26, 43, 9, 36, 3.5), leaf(31, 43, 26, 32, 3.5), leaf(12, 43, -42, 20, 3), leaf(35, 43, 46, 20, 3)].join(''), 'M5 43h38'),
	buis: draw(tones.olive, leaves(boxwood), 'M24 45V12'),
	'bourgeon-de-cassis': draw(tones.olive, bud, `M26 5c-4 9-5 17-2 25M33 26c-4 3-7 4-9 4M17 27c2 2 4 3 7 3M23 44c-4-3-9-3-13-1M27 44c4-4 8-5 13-4${leaf(26, 40, 58, 18, 4)}`),
	the: draw(tones.olive, [leaf(24, 34, 0, 31, 5), leaf(24, 36, -48, 25, 6), leaf(24, 36, 48, 25, 6)].join(''), `${ray(24, 34, 0, 22)}${ray(24, 36, -48, 18)}${ray(24, 36, 48, 18)}M24 34v11`),
	truffe: draw(tones.tan, truffle, 'M14 18l3-2 3 2-1 3h-4zM25 14l3-2 3 2-1 3h-4zM20 26l3-2 3 2-1 3h-4zM31 24l3-2 3 2-1 3h-4zM13 30l3-2 3 2-1 3h-4zM26 35l3-2 3 2-1 3h-4z'),
	humus: draw(tones.tan, mapleLeaf, 'M20 46c1-4 2-6 3-8 1-10 2-18 4-26M23.500 32L13 26M23.500 32l11-4M25 22l-9-5M25 22l9-5'),
	fougere: draw(tones.olive, leaves(fernLeaves), 'M24 46V10'),
	lierre: draw(tones.olive, ivy, 'M24 46V12M24 32l-8 1M24 32l8 1M24 24l-13-3M24 24l13-3'),
	poivre: draw(tones.grey, peppercorns, 'M10 16c2-2 4 1 6-1s3 0 5-1M12 22c2-1 4 1 7-1M29 15c2-1 3 1 6 0M30 20c2-1 3 0 5-1M23 32c2-2 4 1 6-1s4 1 6-1M25 38c2-1 5 1 8-1M9 36c2-1 3 1 5 0M10 40c1-1 2 0 4-1'),
	cannelle: draw(tones.tan, cinnamon, 'M36.500 8c-1.500-.5-3 0-4 1L9.500 34M14 40c1.500-2 1.500-4-.5-5s-4 0-4 2 2 2 2.500 1M22 45l21-23M26 45l17-18M22 45c1 1 3 1 4 0M43 22c1 1 1 3.500 0 5'),
	muscade: draw(tones.tan, nutmeg, 'M16 13c-4 9-3 19 2 27M22 7c-4 11-3 24 2 35M29 8c-3 11-1 23 2 32M35 13c-1 8 0 16 0 22M12 20c3 3 5 2 7 4M28 18c2 2 4 1 7 3M24 30c2 2 5 1 8 3'),
	reglisse: draw(tones.tan, liquorice, `${ellipse(37, 9.8, 2, 3.2)}${ellipse(39.500, 29.300, 2, 3)}M12 17l14-4.500M11 20l9-3M18 32.500l12-3M20 35.500l8-2`),
	girofle: draw(tones.tan, clove, 'M24 4v13M18 7c4 2 8 2 12 0M22 24l1 15M26 24l-1 15'),
	paprika: draw(tones.red, paprika, 'M32 12c0-3 1-5.500 4-8 1.500 0 2.500.5 3 1.500-2 2-2.500 4-2 7M27 14c2 2 4 2 5-1 1.500 2.500 4 3 6 2M30 20c-1 8-6 14-12 18'),
	resine: draw(tones.gold, drop, 'M17 29c0 4.500 2.500 8 6.500 9M28 18c2 3 4 6 4.500 9'),
	chene: draw(tones.olive, oakLeaf, 'M24 46V12M24 34l-6-3M24 34l6-3M24 25l-8-4M24 25l8-4'),
	cedre: draw(tones.olive, conifer, 'M22 36v9h4v-9M24 10v18M19 32l5-4 5 4M20 20l4-3 4 3'),
	pin: draw(tones.tan, cone, 'M24 4c-6 5-9 10-10 15M24 4c6 5 9 10 10 15M12 21c5-1 9 1 12 5 3-4 7-6 12-5M11 29c5-1 10 1 13 6 3-5 8-7 13-6M14 36c4 0 7 2 10 7 3-5 6-7 10-7M18 12c3 1 5 3 6 5 1-2 3-4 6-5'),
	santal: draw(tones.tan, sandal, `${ellipse(24, 16, 18, 9)}${ellipse(24, 16, 11.5, 5.5)}${ellipse(24, 16, 5, 2.2)}M12 28v7M20 31v7M29 31v5M37 28v6`),
	cire: draw(tones.gold, comb),
	'pain-grille': draw(tones.tan, toast, 'M14 20c-3-2-4-5-2-7 2-3 7-3.500 12-3.500S34 10 36 13c2 2 1 5-2 7v18H14zM19 19v5M24 22v5M29 19v5M21 31v3M27 31v3'),
	tabac: draw(tones.tan, tobacco, 'M24 47V9M24 38l-9-8M24 38l9-8M24 30l-11-8M24 30l11-8M24 22l-9-7M24 22l9-7'),
	fumee: draw(tones.grey, smoke),
	cafe: draw(tones.tan, bean(8, 31, 38, 31) + bean(23, 45, 58, 23), 'M8 31c5 0 5-6 10-10s6-9 9-14M23 45c5 1 6-4 10-6s6-4 9.500-6'),
	cacao: draw(tones.tan, pod, 'M34 5c-1 13-10 28-27 35.500M34 5c4 13-5 28-18 38M34 5C22 9 11 22 7 35M34 5c2-1 4-1.500 6-1.500'),
	caramel: draw(tones.tan, candy + wrapper, 'M15 21h13M10 25l-5 0M38 25h5'),
	'pain-frais': draw(tones.tan, baguette, 'M12 28c1 3 3 5 6 6M19 20.500c1 3 3 5 6 6M26.500 13.500c1 3 3 5 6 6M34 8c1 3 3 5 5.500 6'),
	creme: draw(tones.linen, creamPot + swirl, 'M7 22h31M15 27l1.500 12M22 27v12M29 27l-1.500 12M16 14c3 2 7 2 12-2.500M11 22c6 0 14-1 23-4'),
	praline: draw(tones.tan, praline + praline2, 'M14 26l2 17M21 26l1 17M27 26l-1 17M34 26l-2 17M13 21c3-6 8-8 13-8M20 21c3-4 7-5 12-4'),
	'pate-d-amande': draw(tones.linen, marzipan, `M5 22l14 8 24-10M19 30v13${leaf(20, 23, 70, 12, 3)}`),
	graphite: draw(tones.grey, pencil, 'M11 29l8 8M28 11l9 9M31.500 7.500l9 9M8 40l4-1-3-3zM15 27l16-16M20 44c4-3 7 2 11-1s6 0 9-1'),
	craie: draw(tones.linen, chalk, 'M30 8c-2 2-1 5 1.500 7.500S37 18.500 38.500 16.500M13 30l14-13M27 42c3-2 5 1 8-1s5 0 8-2'),
	hydrocarbure: draw(tones.grey, barrel, 'M10.500 16h27M10.500 33h27M12 10h24M24 19c3 4 4.500 6 4.500 8.500a4.500 4.500 0 0 1-9 0C19.500 25 21 23 24 19z'),
	cuir: draw(tones.tan, hide, 'M16 14c2 1.500 5 2 8 2s6-.5 8-2M15 25c0 4-1 7-3 9M33 25c0 4 1 7 3 9M18 33c4-1.500 8-1.500 12 0'),
	gibier: draw(tones.tan, stag, 'M19 24C13 21 8 15 9 4M29 24c6-3 11-9 10-20M10 13c-3-1-5-3-6-6M38 13c3-1 5-3 6-6M14 19c-1-4 1-7 1-11M34 19c1-4-1-7-1-11M20.500 31h.1M27.500 31h.1M21.500 39.500h5L24 42z'),
	fourrure: draw(tones.tan, fur, 'M18 13l2 4M24 11v5M30 13l-2 4M13 21l3 3M20 21l1.500 4M27 21l0 4M34 21l-2 3M16 29l3 3M23 29l1 4M31 29l-2 3M22 36l1.500 3'),
	musc: draw(tones.mauve, flask, 'M18 16v-4h12v4M20 12c-1-2-1-5 0-7h8c1 2 1 5 0 7M8.500 28c5-2 9 2 15.500 0s10-2 15.500 0M15 36h.1M22 38h.1M30 35h.1M25 33h.1'),
	viande: draw(tones.rose, steak, `M11 24c-1.500-8 5-14 14-14 8 0 14 4.500 14 11 0 5-5 6-8 10-3 4-6 8-11 8-6 0-7.500-8-9-15z${ellipse(20, 20, 4.5, 4)}M31 17c2 1 3 3 2 5M20 33c3-1 5-3 6-6`)
};
