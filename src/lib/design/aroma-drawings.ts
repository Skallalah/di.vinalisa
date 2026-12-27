/**
 * Les arômes au trait, comme les pictogrammes des infographies Di.Vinalisa : une ligne fine, et une tache
 * de couleur légèrement décalée dessous. Dessinés pour l'app, dans un carré de 48.
 * `tint` : la tache. `line` : le trait. Tous deux sont des tracés SVG.
 */
export interface AromaDrawing {
	colorHex: string;
	tint: string;
	line: string;
}

/** Les couleurs de la charte, et les nuances que ses infographies en tirent (or des blancs, rose des rosés). */
const tones = {
	red: '#B4504F',
	rose: '#C97F78',
	mauve: '#96606B',
	tan: '#B08A78',
	gold: '#B5A55A',
	olive: '#96935F',
	linen: '#D3C3B2',
	grey: '#A3A3A3'
} as const;

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const ellipse = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
/** Des pétales réguliers autour d'un centre. `width` : la demi-largeur d'un pétale. */
function petals(x: number, y: number, count: number, length: number, width: number, tip = 0.75): string {
	return Array.from({ length: count }, (_, index) => {
		const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
		const at = (along: number, side: number) =>
			`${(x + Math.cos(angle) * along - Math.sin(angle) * side).toFixed(1)} ${(y + Math.sin(angle) * along + Math.cos(angle) * side).toFixed(1)}`;
		return `M${at(2, 0)}C${at(length * 0.35, width)} ${at(length * tip, width)} ${at(length, 0)}C${at(length * tip, -width)} ${at(length * 0.35, -width)} ${at(2, 0)}z`;
	}).join('');
}

const strawberry = 'M24 43C15 38 8 29 9.500 21c1-5 6-6.500 14.500-6.500S37.500 16 38.500 21C40 29 33 38 24 43z';
const pear = 'M23 13c-4.500 0-6.500 3-6.500 7 0 5-7 8-7 14.500C9.500 40.500 15 44 23 44s13.500-3.500 13.500-9.500C36.500 28 29.500 25 29.500 20c0-4-2-7-6.500-7z';
const apple = 'M24 16c-3-3-8-4-12-1-5 4-4.500 13-1.500 19 3 6 7.500 9 11.500 7 1.500-.7 2.500-.7 4 0 4 2 8.500-1 11.500-7 3-6 3.500-15-1.500-19-4-3-9-2-12 1z';
const peach = 'M24 14c-8-4-16.500 2-16.500 11 0 10 9 18 16.500 18s16.500-8 16.500-18c0-9-8.500-15-16.500-11z';
const mango = 'M11 33C6 24 13 13 23 11.500c10-1.500 17 4 17 12.500C40 34 31 42 22 42c-5.500 0-9-4.500-11-9z';
const lemon = 'M5 32c2-.5 2.500-2 2.500-4.500C7.500 19 14 11.500 24 10c5-.7 9.500.5 12.500 3 2 1.500 3.500 1.500 6 1-1.500 2-2 3.500-1.500 6 1.500 9-5 17.500-14.500 19.500-5.500 1-10 0-13.500-2.500-2.500-2-5-3-8-5z';
const mushroomCap = 'M5.500 25C5.500 15 14 8.500 24 8.500S42.500 15 42.500 25c0 2.500-1.500 3.500-4 3.500h-29c-2.500 0-4-1-4-3.500z';
const almonds = 'M17 7c8 6 10.500 13 8.500 20-1.500 5.500-6 8-10 7C9.500 32.500 8 27 9 21.500 10 16 13 11 17 7z';
const secondAlmond = 'M41 18c1 9.500-2.500 16.500-9 20-5 2.500-9.500 1-11.500-2.500 3-1 6-4 7.500-8.500.7-2.500.7-5 0-7.500 3.500-2 8-2.500 13-1.500z';
const hazelnut = 'M24 12.500C33 12.500 39 18 39 26c0 9-9 13.500-15 18-6-4.500-15-9-15-18 0-8 6-13.500 15-13.500z';
const pot = 'M11.500 21h25c3.500 3 5 7 5 11.500 0 6-3.500 10.500-9 10.500h-17c-5.500 0-9-4.500-9-10.500 0-4.500 1.500-8.500 5-11.500z';
const butter = 'M5 27.500L28 18l15 6.500v9L20 43 5 36.500z';
const loaf = 'M9 25c-4.500-2.500-3.500-10 2-10.500C13 10.500 18 9.500 21 12c3-3 8-3 10.500 0 3.500-1.500 7.500 0 8.500 3 4.500 1 4.500 8 0 10v13c0 2-1 3-3 3H12c-2 0-3-1-3-3z';
const log = 'M12 14h25c3.500 0 6 5 6 11s-2.500 11-6 11H12z';
const stone = 'M6 33l4-15 9-11 11 2 11 12-3 15-15 6z';
const oyster = 'M24 42.500c-3 0-4.500-1-6-3C11 35 5.500 28.500 5.500 21.500 7 18 9.500 18 11 14.500 13.500 13 15.500 13 18 9.500c3 .5 4.500-.5 6-2 1.500 1.500 3 2.500 6 2 2.500 3.500 4.500 3.500 7 5 1.500 3.500 4 3.500 5.500 7 0 7-5.500 13.500-12.500 18-1.500 2-3 3-6 3z';
const melon = circle(23, 27, 16);
const pineapple = 'M24 18c8 0 11.500 5 11.500 13S31 45 24 45s-11.500-6-11.500-14S16 18 24 18z';
const roseBloom = 'M24 29c-8 0-12.500-5.500-12.500-13 2.500 0 3.500-1 4.500-3 2.500 1 5 0 8-6 3 6 5.500 7 8 6 1 2 2 3 4.500 3 0 7.500-4.500 13-12.500 13z';
const violet =
	'M24 21C17 20 13 13 16.500 9c4-2.500 8 3.500 7.500 12zM24 21c7-1 11-8 7.500-12-4-2.500-8 3.500-7.500 12zM23.500 22C19 17.500 10 18 9.500 23.500 10.500 28 19 27 23.500 22zM24.500 22C29 17.500 38 18 38.500 23.500 37.500 28 29 27 24.500 22zM24 22.500c-6.500 4-6.500 12 0 13 6.500-1 6.500-9 0-13z';
const leaves =
	'M19 33C11 34 7 30 6.500 24.500 13 23.500 18 26.500 19 33zM22 25c-6.500-2-8.500-7-7-12.500 6 1.500 9 6.500 7 12.500zM21 31c3.500-6.500 10-8 16-5-3 6-9.500 8-16 5zM26 19c1-7 6-11 13-10.500C39 15 33 20 26 19z';
const berries = [circle(16.500, 21, 8), circle(32, 23, 8), circle(23, 35.500, 8)].join('');
const crown = (x: number, y: number) => `M${x - 3} ${y - 2}l1.700 2-1.700 2 2.600-.4L${x} ${y + 3.500}l1-2.400 2.600.4-1.700-2 1.700-2-2.600.4L${x} ${y - 4}l-1 2.400z`;
const flint = 'M5 36l5-10 11-3 7 8-4 10-13 2z';
const secondFlint = 'M27 25l7-9 9 4 .5 9-8.500 4.500z';
const pods = 'M6 42C17 35 28 22 41 5c1.500 1 2 2 2 3.500C32 25 21 37 9 44.500 7.500 44 6.500 43.500 6 42z';

export const aromaDrawings: Record<string, AromaDrawing> = {
	agrumes: {
		colorHex: tones.gold,
		tint: circle(24, 26, 16),
		line: `${circle(24, 26, 16)}${circle(24, 26, 12.500)}M24 13.500v25M11.500 26h25M15.200 17.200l17.600 17.600M32.800 17.200L15.200 34.800M31 11.500C32 6.500 36 4 41.500 4.500 41 10 37 13 31 11.500z`
	},
	citron: { colorHex: tones.gold, tint: lemon, line: `${lemon}M13 27c0-5 3.500-9.500 8.500-11.500M27 28h.1M31 23h.1M25 33.500h.1M32 29h.1` },
	'pomme-verte': { colorHex: tones.linen, tint: apple, line: `${apple}M24 16c0-4 .5-7 2.500-9.500M27 10.500c3-4.500 7.500-5.500 11.500-4.500-1 4.500-5.500 7.500-11.500 4.500zM12.500 21c-1 3.500-.5 7 .5 10` },
	poire: { colorHex: tones.gold, tint: pear, line: `${pear}M23 13c0-3 .5-5.500 2.500-8M26 9c3.500-4 8-4.500 11.500-2-2.500 4.500-7 5.500-11.500 2zM14 34c0 3 1.500 5 4 6` },
	'fruits-blancs': {
		colorHex: tones.linen,
		tint: pear,
		line: `${pear}M23 13c0-3 .5-5.500 2.500-8M23 17c-2.500 0-3.500 1.500-3.500 4 0 5.500-6.500 8.500-6.500 13.500 0 4 4 6 10 6s10-2 10-6c0-5-6.500-8-6.500-13.500 0-2.500-1-4-3.500-4zM23 28c-3.500 2.500-3.500 7 0 8.500 3.500-1.500 3.500-6 0-8.500zM23 31v2.500`
	},
	peche: { colorHex: tones.rose, tint: peach, line: `${peach}M24 14c-4.500 6.500-5.500 14-2 21M24 14c0-3 .5-5 2-7.500M25.500 11.500c3-6 9-7.500 15.500-5.500-2.500 6.500-9 8.500-15.500 5.500z` },
	'fruits-rouges': {
		colorHex: tones.red,
		tint: strawberry,
		line: `${strawberry}M24 15c-3-5-8.500-5.500-12.500-3 2.500 4.500 7 6.500 12.500 6.500s10-2 12.500-6.500c-4-2.500-9.500-2-12.500 3zM24 13c0-3 .5-5.500 2-8M17 25v2M24 24v2M31 25v2M20.500 31v2M27.500 31v2M24 37v1.500`
	},
	'fruits-noirs': { colorHex: tones.mauve, tint: berries, line: `${berries}${crown(15, 20)}${crown(33.500, 22)}${crown(23, 37)}M23 14.500C23 9 27 5 34 5c0 6-4 10-11 9.500zM23 14.500c1.500-2 3.500-4 6-5.500` },
	ananas: {
		colorHex: tones.gold,
		tint: pineapple,
		line: `${pineapple}M24 18c-1.500-4.500-5-7.500-10-8 1.500 2.500 2.500 5 5 7.500M24 18c1.500-4.500 5-7.500 10-8-1.500 2.500-2.500 5-5 7.500M24 18c-3-5-3-10 0-15 3 5 3 10 0 15zM18 20l17 15.500M13.500 25L31.500 41.500M12.500 33l11 11.500M30 20L13 35.500M34.500 25l-18 16.500M35.500 33l-11 11.500`
	},
	melon: { colorHex: tones.rose, tint: melon, line: `${melon}M23 11c-9 6-9 26 0 32M23 11c9 6 9 26 0 32M23 11c0-3.500 1.500-5.500 5-6.500M12.500 15c-3 8-3 16 0 24M33.500 15c3 8 3 16 0 24` },
	mangue: { colorHex: tones.rose, tint: mango, line: `${mango}M29 11.500c0-3 .5-4.500 2-6.500M30 9.500c3-4.500 7.500-5.500 12-3.500-2 4.500-7 6.500-12 3.500zM14 29c-1.500-5 1.500-10 6-12` },
	miel: { colorHex: tones.gold, tint: pot, line: `${pot}M10 15.500h28V21H10zM15 21v7a2.200 2.200 0 0 0 4.400 0v-2a2.200 2.200 0 0 1 4.400 0v6a2.200 2.200 0 0 0 4.400 0V21M29 15.500l7-11M34 3.500l4 2.500` },
	beurre: { colorHex: tones.gold, tint: butter, line: `${butter}M5 27.500L20 34l23-9.500M20 34v9M13 24.200l15 6.500v9M9 32l6 2.500` },
	brioche: { colorHex: tones.tan, tint: loaf, line: `${loaf}M21 12c1.500 1.500 2.500 3.500 2.500 6M31.500 12c1.500 1.500 2 3.500 2 6M12.500 14.500c1.500 1 2.500 2.500 2.500 4.500M15 33.500c4 2 14 2 19 0` },
	noisette: { colorHex: tones.tan, tint: hazelnut, line: `${hazelnut}M9.500 24c4.500-4.500 9-3 14.500-3s10-1.500 14.500 3M24 12.500c0-3 .5-5 2.500-7M19 27c0 5 1.500 8.500 4 12M17 17h.1M24 16.500h.1M31 17h.1` },
	'fruits-secs': { colorHex: tones.tan, tint: `${almonds}${secondAlmond}`, line: `${almonds}${secondAlmond}M17 13c-2 5-3 10-2 15M20.500 16c.5 4 .5 8-1.500 12M37 22.500c0 5-2.500 9-6.500 12M33 22c.5 4-1.500 8-4.500 10.500` },
	champignon: { colorHex: tones.tan, tint: mushroomCap, line: `${mushroomCap}M18 28.500c1 5 .5 9.500-2 13.500 5 3 11 3 16 0-2.500-4-3-8.500-2-13.500M13 20c1.500-3.500 4.500-6 8-7M21.500 33v5M26.500 33v5` },
	boise: { colorHex: tones.tan, tint: log, line: `M12 14h25c3.500 0 6 5 6 11s-2.500 11-6 11H12${ellipse(12, 25, 6.500, 11)}${ellipse(12, 25, 3, 5.500)}M23 20h11M27 25.500h11M22 31h9M26 14l3-6h5l-2 6` },
	epices: { colorHex: tones.red, tint: petals(24, 24, 8, 20, 5, 0.6), line: `${petals(24, 24, 8, 20, 5, 0.6)}${petals(24, 24, 8, 13, 1.800, 0.8)}${circle(24, 24, 2)}` },
	vanille: { colorHex: tones.gold, tint: petals(17, 18, 5, 15, 7), line: `${petals(17, 18, 5, 15, 7)}${circle(17, 18, 2.500)}M27 25C32 19 37 12 41.500 4.500c1.500 1 2 2 1.500 3.500C38 17 33.500 23 28.500 28.500M20 31.500C16 36 11.500 39.500 6 42.500c.5 1.500 1.500 2 3 2 5.500-3 10-7 14.500-11` },
	'fleurs-blanches': { colorHex: tones.linen, tint: petals(24, 21, 5, 18, 9.500, 0.85), line: `${petals(24, 21, 5, 18, 9.500, 0.85)}${circle(24, 21, 3)}M31 39c3 4.500 7.500 5 12 3-2-4.500-7-6-12-3zM17 39c-3 4.500-7.500 5-12 3 2-4.500 7-6 12-3z` },
	violette: { colorHex: tones.mauve, tint: violet, line: `${violet}M24 35.500c0 4 1 6.500 3.500 9M24.500 40c-4-3.500-9-3-12 .5 3.500 3.500 8.500 3 12-.5zM24 25v4M21.500 26l1 2M26.500 26l-1 2` },
	rose: { colorHex: tones.rose, tint: roseBloom, line: `${roseBloom}M24 7c-3.500 5-5.500 10-1.500 14 5-1 7-5.500 5.500-9.500M16 13c.5 6 3 10 8 11.500M32 13c0 5-1.500 8.500-4 10.500M24 29v16M24 40c-2.500-5-7-7-12-5.500 2 5 6.500 7 12 5.500zM24 36c2-4.500 6-6.500 11-5.500-1.500 5-6 7-11 5.500z` },
	'pierre-a-fusil': { colorHex: tones.grey, tint: `${flint}${secondFlint}`, line: `${flint}${secondFlint}M10 26l7 7 11-2M17 33l-6 10M34 16l1 9 8.500 4M35 25l-8 0M22 5v8M12 9l5 6.500M31 6l-3.500 7M6.500 17l6 2` },
	silex: { colorHex: tones.grey, tint: stone, line: `${stone}M10 18l10 3 10-12M20 21l-4 13 7 8M20 21l11 5 10-5M31 26l-8 16M31 26l7 10M16 34L6 33` },
	salin: {
		colorHex: tones.grey,
		tint: 'M24 7l11 6v12l-11 6-11-6V13z',
		line: 'M24 7l11 6v12l-11 6-11-6V13zM13 13l11 6 11-6M24 19v12M4 36.500c3.500 0 3.500-3 7-3s3 3 6.500 3 3-3 6.500-3 3 3 6.500 3 3-3 6.500-3 3.500 3 7 3M4 43c3.500 0 3.500-3 7-3s3 3 6.500 3 3-3 6.500-3 3 3 6.500 3 3-3 6.500-3 3.500 3 7 3'
	},
	vegetal: { colorHex: tones.olive, tint: leaves, line: `${leaves}M14 45C16 33 24 19 39 8.500M11 28c3.500 1 6 2.500 8 5M18 17c2 2 3.500 5 4 8M31 27.500c-4 0-7 1-10 3.500` },
	huitre: { colorHex: tones.grey, tint: oyster, line: `${oyster}M18 39.500L11 17M20.500 40.500l-3-28M24 42V11M27.500 40.500l3-28M30 39.500L37 17M18 39.500c3.500-2 8.500-2 12 0` }
};
