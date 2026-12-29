import { leaf, petals, ray } from '../aroma-shapes.ts';
import { bunch, circle, ellipse, leafLayers, placed, rows, step, vineLeaf, type Layer, type Sketch } from './pen.ts';

const n = (value: number) => Math.round(value * 10) / 10;

/** Une bouteille de face, au trait. `shoulder` : tombante (bourgogne) ou carrée (bordeaux). */
interface BottleForm { neck: number; body: number; collar: number; shoulder: number; soft: number; foot?: number }
function bottlePath(x: number, top: number, bottom: number, { neck, body, collar, shoulder, soft, foot = body }: BottleForm): string {
	const side = (s: number) => ({ neck: n(x + s * neck), body: n(x + s * body), foot: n(x + s * foot) });
	const [left, right] = [side(-1), side(1)];
	const [low, high] = [top + shoulder, top + collar];
	const bend = (low - high) * soft;
	return `M${left.neck} ${top}V${high}C${left.neck} ${n(high + bend)} ${left.body} ${n(low - bend)} ${left.body} ${low}L${left.foot} ${bottom - 5}q0 5 5 5H${n(right.foot - 5)}q5 0 5-5L${right.body} ${low}C${right.body} ${n(low - bend)} ${right.neck} ${n(high + bend)} ${right.neck} ${high}V${top}Z`;
}
const forms = {
	champagne: { neck: 6.5, body: 20, collar: 26, shoulder: 78, soft: 0.42 },
	provence: { neck: 6, body: 15.5, collar: 34, shoulder: 62, soft: 0.5, foot: 17.5 },
	alsace: { neck: 5, body: 15.5, collar: 18, shoulder: 88, soft: 0.34 },
	bordelais: { neck: 6, body: 17.5, collar: 38, shoulder: 60, soft: 0.5 },
	rhone: { neck: 6, body: 18.5, collar: 34, shoulder: 74, soft: 0.42 },
	bourgogne: { neck: 6, body: 20, collar: 30, shoulder: 78, soft: 0.38 }
} satisfies Record<string, BottleForm>;
/** Une silhouette pleine, pour reconnaître sa forme : l'étiquette et le reflet y sont taillés. */
function silhouette(form: BottleForm, isSparkling = false): Sketch {
	const { neck, body, shoulder } = form;
	const layers: Layer[] = [['solid', bottlePath(30, 6, 156, form)]];
	layers.push(['cut', `M${30 - body - 3} ${shoulder + 22}h${2 * body + 6}v36h${-2 * body - 6}z`], ['line', `M${30 - body} ${shoulder + 22}h${2 * body}v36h${-2 * body}z`]);
	layers.push(['gleam', `M${30 - body + 6} ${shoulder + 15}V${shoulder + 1}`]);
	layers.push(isSparkling ? ['solid', `M${30 - neck - 3} 10c0-9 ${2 * neck + 6}-9 ${2 * neck + 6} 0v5h${-2 * neck - 6}z`] : ['solid', `M${30 - neck - 1.5} 4h${2 * neck + 3}v6h${-2 * neck - 3}z`]);
	layers.push(['gleam', `M${30 - neck - 4} ${isSparkling ? 17 : 13}h${2 * neck + 8}`]);
	return { box: [2, 0, 56, 160], layers };
}

/** Un fût vu de face, sur son bord : deux cercles, des douelles, la bonde. */
function caskHead(x: number, y: number, r: number, isFull = false): Layer[] {
	const inner = r * 0.78;
	const staves = rows(5, (at) => {
		const dx = (at - 0.5) * 2 * inner * 0.72;
		const dy = Math.sqrt(inner * inner - dx * dx);
		return `M${n(x + dx)} ${n(y - dy)}V${n(y + dy)}`;
	});
	return [['shape', circle(x, y, r)], [isFull ? 'solid' : 'line', circle(x, y, inner)], [isFull ? 'gleam' : 'fine', staves]];
}

const wineGlass = (x: number, y: number, s: number): Layer[] => [
	['shape', `M${x - 15 * s} ${y}h${30 * s}c${3 * s} ${24 * s}-${2 * s} ${38 * s}-${15 * s} ${38 * s}s-${18 * s}-${14 * s}-${15 * s}-${38 * s}z`],
	['solid', `M${x - 15.6 * s} ${y + 15 * s}q${8 * s}-${3 * s} ${15.6 * s} 0t${15.6 * s} 0c0 ${14 * s}-${4 * s} ${22.500 * s}-${15.6 * s} ${22.500 * s}s-${15.6 * s}-${8 * s}-${15.6 * s}-${22.500 * s}z`],
	['line', `M${x} ${y + 38 * s}v${30 * s}M${x - 12 * s} ${y + 70 * s}q${12 * s}-${5 * s} ${24 * s} 0`]
];

/** Un rang de vignes en perspective, au pied d'un paysage. */
const vineyardRows = (y: number, bottom: number, x = 80, half = 74) =>
	rows(9, (at) => `M${n(x + (at - 0.5) * half * 0.9)} ${y}L${n(x + (at - 0.5) * 2 * half)} ${bottom}`);

const cork = (top: number, bottom: number, x: number, rx: number, ry: number) =>
	`M${x - rx} ${top}a${rx} ${ry} 0 0 1 ${2 * rx} 0V${bottom}a${rx} ${ry} 0 0 1 ${-2 * rx} 0z`;

/** Notre rat, assis, le museau au-dessus de son verre. */
const rat: Layer[] = [
	['line', 'M112 128C140 134 156 120 152 104S130 92 134 80'],
	['shape', 'M58 126C52 108 60 92 66 78C54 74 42 70 32 60C28 56 30 52 35 50C46 44 54 36 66 32C84 26 96 38 100 52C122 64 134 92 124 116C122 124 116 128 108 128H64z'],
	['shape', circle(82, 26, 15)],
	['solid', circle(82, 26, 9)],
	['line', 'M66 32a12 12 0 0 1 8-12'],
	['solid', `${circle(57, 49, 3.400)}M28 57a5 5 0 1 1 6 4z`],
	['fine', 'M38 60L16 54M38 62L14 64M40 65L20 74'],
	['line', 'M108 128c-10 0-16-8-14-18s12-16 20-12M92 128H72q-6 0-6-4'],
	...wineGlass(36, 82, 0.62),
	['shape', 'M72 82C62 84 54 90 46 92q-4 3 0 6c12 2 24-2 32-8'],
	['line', 'M46 92l-3 1M46 98l-3 0']
];
/** L'étincelle des budgets, la même que dans les onglets. */
const spark = (x: number, y: number, scale: number) => placed([['ink', 'M0 -10C.6 -2 2 -.6 10 0C2 .6 .6 2 0 10C-.6 2 -2 .6 -10 0C-2 -.6 -.6 -2 0 -10Z']], x, y, scale);

/** Une bouteille de face : son vin, son étiquette à la grappe, sa capsule. */
const bottle: Layer[] = [
	['shape', bottlePath(60, 10, 156, { neck: 8, body: 24, collar: 38, shoulder: 62, soft: 0.6 })],
	// Le vin, son étiquette, sa capsule.
	['solid', 'M36.500 80q12-4 23.500 0t23.500 0V150q0 5-5 5H41.500q-5 0-5-5z'],
	['cut', 'M34 94h52v38H34z'],
	['line', 'M36 94h48v38H36z'],
	['solid', 'M50 4h20v5h-2v22H52V9h-2z'],
	['gleam', 'M56 27L59 13M42 90l3-6'],
	['line', 'M60 103c0-3 1-5 3-6'],
	...bunch(60, 107, 3.8, [3, 2, 1], 'solid'),
	['fine', 'M46 125h28']
];
/** Le repère de la carte : un rond et sa pointe en bas, ici en (x, y). Il efface ce qui est derrière lui. */
const pin = (x: number, y: number, r: number): Layer[] => (['cut', 'shape'] as const).map((kind) => {
	const [wide, tip] = kind === 'cut' ? [r + 4, y + 5] : [r, y];
	const top = y - r * 2.45;
	const middle = top + r;
	return [kind, `M${n(x)} ${n(tip)}C${n(x - wide * 0.3)} ${n(tip - r * 0.5)} ${n(x - wide)} ${n(middle + r * 0.75)} ${n(x - wide)} ${n(middle)}a${wide} ${wide} 0 0 1 ${2 * wide} 0C${n(x + wide)} ${n(middle + r * 0.75)} ${n(x + wide * 0.3)} ${n(tip - r * 0.5)} ${n(x)} ${n(tip)}z`];
});

/** Le caviste : un store rayé, des bouteilles en vitrine, une porte. */
const shop: Layer[] = [
	['shape', 'M12 40H118V116H12z'],
	['line', 'M20 56H76V100H20z'],
	...[33, 48, 63].flatMap((x, at): Layer[] => [[at === 1 ? 'solid' : 'shape', bottlePath(x, 61, 100, { neck: 2.500, body: 6, collar: 10, shoulder: 18, soft: 0.5 })]]),
	['shape', 'M86 56H108V116H86z'],
	['line', 'M92 84v8'],
	['shape', 'M20 8H110L124 38a11.800 9 0 0 1 -23.600 0a11.800 9 0 0 1 -23.600 0a11.800 9 0 0 1 -23.600 0a11.800 9 0 0 1 -23.600 0a11.800 9 0 0 1 -23.600 0z'],
	['solid', 'M38 8H56L53.200 38a11.800 9 0 0 1 -23.600 0zM74 8H92L100.400 38a11.800 9 0 0 1 -23.600 0z'],
	['line', 'M20 8H110L124 38H6zM38 8L29.600 38M56 8L53.200 38M74 8L76.800 38M92 8L100.400 38'],
	['line', 'M2 116H128']
];
/** Le bar à vin : une lampe, un comptoir, deux verres et la bouteille. */
const bar: Layer[] = [
	['line', 'M65 0V12'],
	['solid', 'M45 28a20 17 0 0 1 40 0z'],
	['line', 'M41 28H89'],
	['fine', 'M52 35L48 43M65 35V43M78 35L82 43'],
	...wineGlass(32, 42, 0.56),
	...wineGlass(98, 42, 0.56),
	['shape', bottlePath(65, 48, 82, { neck: 3, body: 7, collar: 9, shoulder: 16, soft: 0.5 })],
	['solid', 'M58.500 68H71.500V81H58.500z'],
	['shape', 'M14 88H116V116H14z'],
	['fine', rows(5, (at) => `M${n(30 + at * 70)} 96L${n(24 + at * 70)} 108`)],
	['shape', 'M6 81H124V89H6z'],
	['line', 'M2 116H128']
];

export const objects = {
	/* Définir un vin */
	grappe: {
		box: [6, 0, 116, 146],
		layers: [
			['line', 'M64 34C63 24 66 14 74 6M66 24c-12-2-20 0-30-8M70 14c8 3 14 1 18-3 4-5-2-9-5-5-3 5 5 11 14 8'],
			...leafLayers(54, 28, -112, 50),
			...leafLayers(76, 26, 98, 48),
			...bunch(64, 42, 9.6, [3, 4, 5, 4, 3, 2, 1]),
			['fine', 'M40 65a5 5 0 0 1 4-5M58 65a5 5 0 0 1 4-5M75 65a5 5 0 0 1 4-5M50 80a5 5 0 0 1 4-5M67 80a5 5 0 0 1 4-5M58 95a5 5 0 0 1 4-5']
		]
	},
	domaine: {
		box: [2, 4, 156, 132],
		layers: [
			['line', 'M2 104C26 96 52 94 80 94s54 2 78 10'],
			// Le corps de logis et son toit à la Mansart.
			['shape', 'M50 58H110V96H50z'],
			['solid', 'M46 58L55 34H105L114 58z'],
			['shape', 'M72 50l8-14 8 14v8H72z'],
			['line', 'M64 34V24h7v10M91 34V24h7v10'],
			// Les deux tours.
			['shape', 'M26 52H50V98H26zM110 52h24V98H110z'],
			['solid', 'M22 53L38 14L54 53zM106 53L122 14L138 53z'],
			['line', 'M38 14V5M122 14V5'],
			['gleam', 'M34 45L39 30M118 45L123 30M64 52L69 41'],
			['line', 'M74 97V84a6 6 0 0 1 12 0V97M80 42v8'],
			['line', 'M57 67h7v10h-7zM96 67h7v10h-7zM35 64h6v10h-6zM119 64h6v10h-6zM35 82h6v8h-6zM119 82h6v8h-6z'],
			['fine', 'M60.5 67v10M99.5 67v10M77 67h6v8h-6z'],
			// Le vignoble devant la maison.
			['fine', vineyardRows(106, 134)],
			['line', 'M2 116q78-20 156 0']
		]
	},
	appellation: {
		box: [2, 2, 156, 128],
		layers: [
			// Une terre délimitée, oblique comme le logo ; une parcelle en porte le nom.
			['shape', 'M36 66H156L124 128H4z'],
			['solid', 'M78 66H156L141 95H63z'],
			['fine', rows(4, (at) => `M${n(43 + at * 26)} 73L${n(34 + at * 26)} 90`) + rows(4, (at) => `M${n(24 - at * 9)} ${n(102 + at * 19)}h27`) + rows(6, (at) => `M${n(70 + at * 58)} 102L${n(60 + at * 58)} 121`)],
			['gleam', rows(4, (at) => `M${n(82 - at * 9)} ${n(73 + at * 16)}h${66}`)],
			['line', 'M63 95H141M20 97L63 95M63 95L46 128M78 66L63 95'],
			['cut', 'M104 92C92 72 78 62 78 40a26 26 0 0 1 52 0C130 62 116 72 104 92z'],
			['shape', 'M104 88C94 70 81 60 81 40a23 23 0 0 1 46 0C127 60 114 70 104 88z'],
			['line', 'M104 30c0-4 2-7 5-9'],
			...bunch(104, 34, 5, [3, 2, 1], 'solid')
		]
	},
	cru: {
		box: [14, 2, 92, 128],
		layers: [
			['solid', 'M40 76L26 128L43 118L52 130L62 84zM80 76L94 128L77 118L68 130L58 84z'],
			['gleam', 'M42 92L36 112M78 92L84 112'],
			['shape', `M${Array.from({ length: 16 }, (_, index) => { const [a, b] = [step(60, 46, index * 22.5, 41), step(60, 46, index * 22.5 + 11.25, 47)]; const c = step(60, 46, index * 22.5 + 22.5, 41); return `${index ? '' : `${n(a.x)} ${n(a.y)}`}Q${n(b.x)} ${n(b.y)} ${n(c.x)} ${n(c.y)}`; }).join('')}Z`],
			['line', circle(60, 46, 32)],
			// Un coteau, ses rangs et le soleil : un lieu très précis.
			['solid', 'M66 36a9 9 0 1 0-18 0z'],
			['line', 'M57 22v-4M45 27l-3-3M69 27l3-3M30 56C42 42 54 36 66 38s18 8 24 16'],
			['fine', 'M47 45L38 68M57 40L52 76M67 38.500L69 77M78 43L84 66']
		]
	},
	bouteille: { box: [20, 0, 80, 160], layers: bottle },
	liege: {
		box: [18, 0, 84, 132],
		layers: [
			['shape', cork(18, 114, 60, 38, 14)],
			// Le bout qui a touché le vin.
			['solid', 'M22 92q10 5 19 1t19 2 19-2 19 1V114a38 14 0 0 1-76 0z'],
			['shape', ellipse(60, 18, 38, 14)],
			['line', 'M34 46q4 6 9 3M74 40h10M52 64q6-5 11 1M82 62q-4 6-9 3M31 74h8M66 82q5 3 9-1'],
			['fine', 'M44 17q8-6 16-2t17-1M50 24q9 3 18-1M30 58v4M58 44v5M88 80v4M46 82v3M70 54h3'],
			['gleam', 'M36 116L41 103']
		]
	},
	/* Produire un vin */
	chai: {
		box: [0, 0, 176, 128],
		layers: [
			...caskHead(66, 34, 31),
			...caskHead(34, 88, 31),
			...caskHead(98, 88, 31, true),
			['line', 'M6 126q28-12 56 0M70 126q28-12 56 0'],
			['line', 'M132 126V92h40v34M128 92h48'],
			['shape', bottlePath(144, 34, 92, { neck: 3.500, body: 9, collar: 14, shoulder: 25, soft: 0.6 })],
			['solid', 'M140 34h8v11h-8zM135.500 66h17v14h-17z'],
			...wineGlass(164, 62, 0.42)
		]
	},
	futs: {
		box: [0, 0, 132, 128],
		layers: [...caskHead(66, 34, 32), ...caskHead(34, 90, 32), ...caskHead(98, 90, 32, true), ['line', 'M2 126h128']]
	},
	panier: {
		box: [0, 0, 150, 130],
		layers: [
			['line', 'M14 62C-2 40 10 26 26 40M136 62c16-22 4-36-12-22'],
			...bunch(48, 24, 9, [2, 4, 4]),
			...bunch(102, 24, 9, [2, 4, 4]),
			...bunch(75, 14, 9, [2, 3, 4, 5], 'solid').map(([kind, d]): Layer => [kind, d]),
			['gleam', rows(4, (at) => `M${n(47 + at * 50)} 62a4 4 0 0 1 4-4`)],
			['shape', 'M10 60H140L122 122q-1 5-7 5H35q-6 0-7-5z'],
			['shape', 'M7 56H143q3 5 0 10H7q-3-5 0-10z'],
			['fine', rows(8, (at) => `M${n(18 + at * 92)} 67L${n(38 + at * 82)} 126`) + rows(8, (at) => `M${n(40 + at * 92)} 67L${n(30 + at * 82)} 126`)],
			['cut', vineLeaf(75, 62, 180, 46)],
			...leafLayers(75, 64, 180, 42)
		]
	},
	fouloir: {
		box: [0, 0, 140, 128],
		layers: [
			['line', 'M20 6L40 44H100L120 6'],
			...bunch(70, 10, 8, [5, 4, 3]),
			['shape', circle(50, 62, 19)],
			['shape', circle(90, 62, 19)],
			['fine', [0, 45, 90, 135].map((angle) => [50, 90].map((x) => { const [a, b] = [step(x, 62, angle, 19), step(x, 62, angle, -19)]; return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`; }).join('')).join('')],
			['solid', 'M66 86c-4 7-1 10 1 10s5-3 1-10zM74 90c-4 7-1 10 1 10s5-3 1-10z'],
			['shape', 'M14 100H126V120q0 6-6 6H20q-6 0-6-6z'],
			['solid', 'M15 108q14-4 27 0t28 0 28 0 27 0V120q0 5-5 5H20q-5 0-5-5z'],
			['gleam', 'M24 120l3-6']
		]
	},
	cuve: {
		box: [0, 0, 116, 132],
		layers: [
			['shape', 'M14 18H102V112H14z'],
			['solid', 'M15 40q11-4 21.500 0t21.500 0 21.500 0 21.500 0V111H15z'],
			['shape', 'M10 12H106V20H10z'],
			['gleam', 'M22 60L27 46M22 74L30 52'],
			['cut', circle(58, 80, 19)],
			['line', circle(58, 80, 17)],
			['line', `${circle(58, 80, 5)}M58 63v12M58 85v12M41 80h12M63 80h12`],
			['line', 'M24 112l-6 18M92 112l6 18M102 100h9v8M58 12V3M52 3h12']
		]
	},
	barrique: {
		box: [0, 0, 124, 128],
		layers: [
			['shape', 'M16 92L4 126H120L108 92q-46 40-92 0z'],
			...caskHead(62, 56, 52, true),
			['cut', 'M56 78h12v24H56z'],
			['shape', 'M58 80h8v8h-8zM59 88h6v10h-6zM52 78h20'],
			['solid', 'M62 102c-4 7-1 10 0 10s4-3 0-10z']
		]
	},
	pressoir: {
		box: [0, 0, 120, 140],
		layers: [
			['line', 'M60 6V58M34 8H86'],
			['solid', 'M28 4h12v8H28zM80 4h12v8H80z'],
			['shape', 'M12 34Q60 22 108 34v10Q60 32 12 44z'],
			['line', 'M18 44V108M102 44V108'],
			['shape', 'M30 62H90V106H30z'],
			['solid', 'M34 68h8v36h-8zM48 68h8v36h-8zM64 68h8v36h-8zM78 68h8v36h-8z'],
			['shape', 'M27 72H93v5H27zM27 94H93v5H27zM36 56H84v7H36z'],
			['shape', 'M10 106H110L102 116H18z'],
			['line', 'M26 116l-8 22M94 116l8 22'],
			['solid', 'M60 119c-5 8-2 12 0 12s5-4 0-12z']
		]
	},
	filtre: {
		box: [0, 0, 124, 132],
		layers: [
			['line', 'M4 8H46V20M4 16H38V20'],
			['shape', 'M12 34q0-12 12-12H76q12 0 12 12V116H12z'],
			['solid', 'M13 76H87V115H13z'],
			['line', 'M12 44q9-5 19 0t19 0 19 0 19 0M12 76H88M12 60H88'],
			['fine', rows(8, (at) => circle(20 + at * 60, at * 7 % 2 > 1 ? 51 : 54, 1.800)) + rows(9, (at) => `M${n(16 + at * 64)} 72l5-8`)],
			['gleam', 'M20 104L26 86'],
			['shape', 'M88 96h14v-6h6v6h4q8 0 8 8v6h-8v-4H88z'],
			['solid', 'M116 114c-4 7-1 10 0 10s4-3 0-10z'],
			['line', 'M22 116l-4 14M78 116l4 14']
		]
	},
	bouteilles: {
		box: [0, 0, 132, 160],
		layers: [22, 110, 66].flatMap((x, index): Layer[] => [
			['shape', bottlePath(x, 10, 156, { neck: 6.500, body: 20, collar: 32, shoulder: 74, soft: 0.4 })],
			['solid', `M${x - 8} 4h16v5h-1.500v22h-13V9H${x - 8}z`],
			[index === 2 ? 'solid' : 'line', `M${x - 20} 96h40v32h-40z`],
			...(index === 2 ? bunch(x, 105, 3.800, [3, 2, 1]).map(([, d]): Layer => ['cut', d]) : [['fine', `M${x - 12} 106h24M${x - 12} 113h24M${x - 12} 120h14`] as Layer]),
			['fine', `M${x - 14} 88V80q1-8 5-15`]
		])
	},
	thermometre: {
		box: [0, 0, 60, 140],
		layers: [
			['shape', 'M18 16a12 12 0 0 1 24 0V96a20 20 0 1 1-24 0z'],
			['solid', `${circle(30, 112, 12)}M26 74h8v30h-8z`],
			['gleam', 'M24 116l3-8'],
			['line', 'M42 26h9M42 42h9M42 58h9M42 74h9'],
			['fine', 'M42 34h5M42 50h5M42 66h5']
		]
	},
	/* Les caractéristiques des cépages */
	/* Déguster : le même verre à chaque étape, ce qu'on y voit, ce qu'on y goûte, ce qu'on y sent. */
	'verre-loupe': {
		box: [4, 0, 126, 140],
		layers: [
			...wineGlass(50, 14, 1.65),
			['cut', circle(80, 58, 31)],
			['shape', circle(80, 58, 28)],
			['solid', 'M58.500 52q10-5 21.500 0t21.500 0A22.300 22.300 0 1 1 58.500 52z'],
			['gleam', 'M70 68L78 54M80 68L84 61'],
			['fine', 'M62 44C65 38 70 35 76 34'],
			['shape', 'M99 81L104 76L126 100Q127 107 119 107z']
		]
	},

	'verre-parfume': {
		box: [0, 0, 130, 140],
		layers: [
			...wineGlass(65, 66, 1),
			['line', 'M56 58C46 48 62 42 52 30M74 58C84 48 68 42 78 28'],
			['solid', circle(26, 40, 9)], ['shape', circle(42, 48, 9)], ['line', 'M26 31C28 20 34 12 42 8M42 39C42 26 42 16 42 8'],
			['shape', petals(102, 38, 5, 20, 10)], ['solid', circle(102, 38, 5)],
			['solid', leaf(66, 22, 12, 22, 7)], ['gleam', ray(66, 22, 12, 14, 3)]
		]
	},

	'verre-vague': {
		box: [22, 2, 108, 148],
		layers: [
			['line', 'M35.500 42H57'],
			['solid', 'M35.500 67C47 69 54 60 57 44C61 22 78 8 97 13C113 17 117 33 107 41C104 32 95 29 88 35C83 39.500 80 45 80.500 52C82 80 76 98 58 98S34 84 35.500 67z'],
			['line', 'M35.500 42C31 78 38.500 99 58 99S85 78 80.500 42M58 99V144M40 147q18-7.500 36 0'],
			['gleam', 'M63 46C67 30 78 20 92 20'],
			['solid', 'M112 50C116 57 120 60 120 65A7.500 7.500 0 0 1 105 65C105 60 109 57 112 50z' + circle(118, 10, 4)]
		]
	},
	sens: {
		box: [0, 0, 100, 130],
		layers: [['line', 'M36 40c-10-10 8-16-1-28M52 38c-10-11 9-18 0-32M68 40c-10-10 8-16-1-28'], ...wineGlass(50, 52, 1.02)]
	},
	calendrier: {
		box: [0, 0, 124, 124],
		layers: [
			['shape', 'M8 18H116V114q0 6-6 6H14q-6 0-6-6z'],
			['solid', 'M8 18H116V42H8z'],
			['gleam', 'M20 35L24 25'],
			['cut', 'M29 8h10v20H29zM85 8h10v20H85z'],
			['line', 'M34 6v20M90 6v20'],
			['line', [58, 78, 98].flatMap((y) => [24, 43, 62, 81, 100].map((x) => `M${x - 3} ${y}h6`)).join('')],
			['cut', circle(81, 86, 23)],
			...leafLayers(83, 72, 60, 20),
			['line', 'M81 73v-6'],
			...bunch(81, 78, 5.500, [3, 3, 2, 1])
		]
	},
	resistance: {
		box: [2, 0, 116, 130],
		layers: [
			['shape', 'M60 4C76 16 94 20 112 20C114 74 98 108 60 126C22 108 6 74 8 20C26 20 44 16 60 4z'],
			['fine', 'M60 14C74 23 88 27 103 28C103 74 90 100 60 115C30 100 17 74 17 28C32 27 46 23 60 14z'],
			...leafLayers(60, 98, 0, 72),
			['line', 'M60 98V80']
		]
	},
	climat: {
		box: [0, 0, 156, 116],
		layers: [
			['line', rows(7, (at) => { const angle = -78 + at * 156; const [a, b] = [step(78, 62, angle, 40), step(78, 62, angle, 56)]; return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`; })],
			['solid', circle(78, 62, 31)],
			['gleam', 'M60 52L66 40'],
			['shape', 'M2 82C34 58 58 60 84 74s48 10 70-4V114H2z'],
			['fine', rows(9, (at) => `M${n(20 + at * 118)} ${n(70 + Math.abs(at - 0.45) * 12)}L${n(4 + at * 148)} 113`)],
			['shape', 'M100 34a11 11 0 0 1 19-9 13 13 0 0 1 24 5 9 9 0 0 1 1 18H104a7.500 7.500 0 0 1-4-14z']
		]
	},
	/* Les bouchons */
	synthetique: {
		box: [18, 0, 84, 132],
		layers: [
			['shape', cork(18, 114, 60, 38, 14)],
			['shape', ellipse(60, 18, 38, 14)],
			['solid', 'M22 40a38 14 0 0 0 76 0v7a38 14 0 0 1-76 0zM22 101a38 14 0 0 0 76 0v7a38 14 0 0 1-76 0z'],
			['line', 'M60 70c0-4 2-7 5-8'],
			...bunch(60, 75, 5.500, [3, 2, 1]),
			['fine', ellipse(60, 18, 26, 8)]
		]
	},
	'verre-bouchon': {
		box: [6, 0, 108, 128],
		layers: [
			['shape', 'M36 48H84V112a24 9 0 0 1-48 0z'],
			['solid', 'M35 54a25 9 0 0 0 50 0v8a25 9 0 0 1-50 0z'],
			['shape', 'M14 24V38a46 15 0 0 0 92 0V24z'],
			['shape', ellipse(60, 24, 46, 16)],
			['fine', `${ellipse(60, 24, 32, 10)}M28 45v5M44 50v5M76 50v5M92 45v5`],
			['line', 'M45 104L52 76M53 108L57 92']
		]
	},
	capsule: {
		box: [10, 0, 100, 128],
		layers: [
			['shape', 'M16 22V108a44 14 0 0 0 88 0V22z'],
			['solid', 'M16 74a44 14 0 0 0 88 0V108a44 14 0 0 1-88 0z'],
			['line', 'M16 62a44 14 0 0 0 88 0M16 68a44 14 0 0 0 88 0'],
			['fine', rows(13, (at) => { const x = 20 + at * 80; const y = Math.sqrt(1 - ((x - 60) / 44) ** 2) * 14; return `M${n(x)} ${n(26 + y)}V${n(55 + y)}`; })],
			['shape', ellipse(60, 22, 44, 15)],
			['gleam', 'M28 110L33 92']
		]
	},
	'bouteille-champagne': silhouette(forms.champagne, true),
	'bouteille-provence': silhouette(forms.provence),
	'bouteille-alsace': silhouette(forms.alsace),
	'bouteille-bordelais': silhouette(forms.bordelais),
	'bouteille-rhone': silhouette(forms.rhone),
	'bouteille-bourgogne': silhouette(forms.bourgogne),
	/* Les autres produits d'appellation : fromage, huile, eau-de-vie, fruits. */
	'autres-produits': {
		box: [0, 0, 420, 100],
		layers: [
			['shape', 'M4 60L62 30Q90 36 92 58V84H4z'],
			['solid', 'M5 61H91V83H5z'],
			['line', 'M4 60H92'],
			['cut', `${circle(24, 73, 5)}${circle(48, 68, 3.5)}${circle(68, 75, 5.5)}`],
			['line', `${circle(24, 73, 5)}${circle(48, 68, 3.5)}${circle(68, 75, 5.5)}`],
			['shape', 'M144 8h12v20q14 8 14 24V88q0 5-5 5H135q-5 0-5-5V52q0-16 14-24z'],
			['solid', 'M131 58q10-4 19 0t19 0V88q0 4-4 4H135q-4 0-4-4z'],
			['line', 'M141 8h18M176 90c8-14 8-26 20-36'],
			['solid', 'M186 74q12-2 14 8-12 4-14-8zM184 70q-10-4-8-14 11 2 8 14z'],
			['shape', 'M250 6h14v26q12 6 12 18V88q0 5-5 5H243q-5 0-5-5V50q0-12 12-18z'],
			['solid', 'M248 4h18v10H248zM239 56h36v24H239z'],
			['gleam', 'M246 68h22M250 74h14'],
			['shape', circle(334, 68, 25)],
			['solid', circle(378, 66, 27)],
			['gleam', 'M364 58L369 48'],
			['line', 'M334 45c0-8 2-12 6-16M378 41c0-8 3-14 8-18'],
			['solid', vineLeaf(342, 32, 60, 22)]
		]
	},
	/* Fun Facts, et Boire */
	bicorne: {
		box: [0, 0, 160, 96],
		layers: [
			['solid', 'M6 78C36 70 50 18 82 8C120 2 132 48 156 62C158 74 146 80 134 76C102 66 58 68 26 86C14 90 4 86 6 78z'],
			['gleam', 'M30 74C60 54 112 52 136 66M60 40C68 28 76 20 88 18'],
			['cut', circle(108, 36, 13)],
			['line', `${circle(108, 36, 10)}${circle(108, 36, 4)}M108 46v14`]
		]
	},
	richesse: {
		box: [0, 0, 150, 140],
		layers: [
			// Un cep qui pousse sur des pièces.
			...([[24, 2], [75, 5], [126, 3]] as const).flatMap(([x, count]) => Array.from({ length: count }, (_, at): Layer[] => {
				const y = 124 - at * 11;
				return [['shape', `M${x - 22} ${y - 4}v8a22 7 0 0 0 44 0v-8z`], [at === count - 1 ? 'solid' : 'shape', ellipse(x, y - 4, 22, 7)]];
			}).flat()),
			['line', 'M75 74C74 58 78 44 72 26M75 56C66 50 56 48 46 50M75 44C84 40 94 38 104 42M72 26c-2-10 8-16 13-10 4 6-4 10-7 5'],
			...leafLayers(50, 50, -100, 34),
			...leafLayers(100, 41, 100, 34),
			...leafLayers(72, 30, -28, 28),
			...bunch(97, 58, 5.500, [3, 2, 1]),
			['fine', 'M97 52c0-5 1-8 3-11']
		]
	},
	rat: { box: [0, 0, 160, 140], layers: rat },
	/* Boire */
	caviste: { box: [0, 2, 130, 118], layers: shop },
	'bar-a-vin': { box: [0, 0, 130, 118], layers: bar },
	'rat-bouteille': {
		box: [0, -4, 162, 164],
		layers: [
			...placed(bottle, -18, -2, 1),
			...placed(rat, 65, 72, 0.6),
			...spark(102, 50, 1.6), ...spark(80, 20, 1), ...spark(128, 22, 1.15)
		]
	},
	lieux: {
		box: [0, -8, 176, 150],
		layers: [
			...placed(shop, 0, 50, 0.68), ...placed(bar, 88, 50, 0.68),
			['line', 'M0 129H176'],
			...pin(88, 78, 32), ...placed([['line', 'M64 34C63 24 66 14 74 6']], 60, 8, 0.4), ...placed(bunch(64, 42, 9.6, [3, 4, 3, 2, 1], 'solid'), 62, 2, 0.42)
		]
	}
} satisfies Record<string, Sketch>;
