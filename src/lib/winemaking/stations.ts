import { drawings } from '../design/drawings/index.ts';
import { vineLeaf } from '../design/drawings/pen.ts';
import type { WinemakingScene, WineStyle } from '../domain/library.ts';
import { Brush, type Matter } from './brush.ts';
import { clamp, ease, grain, mix, scatter, stepGrains, Surface, type Grain } from './matter.ts';

/** Chaque poste de la cave tient dans 360 sur 300, posé sur le même sol. */
export const floor = 284;
const paperLine = '#F8F4EF';
export interface Station {
	/** Une nouvelle étape dans le même récipient. */
	enter(scene: WinemakingScene): void;
	/** Un soixantième de seconde. */
	step(): void;
	draw(brush: Brush): void;
	/** Un doigt le touche. */
	touch(x: number, y: number): void;
}
const tick = 1 / 60;
const box = (left: number, right: number, top: number, bottom: number) => (item: Grain) => {
	item.x = clamp(item.x, left + item.r * 0.8, right - item.r * 0.8);
	item.y = clamp(item.y, top + item.r * 0.7, bottom - item.r * 0.7);
};
const nudge = (grains: Grain[], x: number, y: number) => {
	for (const item of grains) {
		const [dx, dy] = [item.x - x, item.y - y];
		const force = 5 * Math.exp(-(dx * dx + dy * dy) / 1400);
		item.px -= dx * 0.04 * force;
		item.py -= dy * 0.04 * force;
	}
};

/** Vendange et tri : la table porte les grappes au panier, les feuilles tombent avant. */
class Harvest implements Station {
	private time = 0;
	private berries: Grain[] = Array.from({ length: 48 }, (_, index) => grain(240 + (index % 5) * 18, 250 - Math.floor(index / 5) * 17, 8.5));
	/** Ce qui avance sur la table. */
	private cargo = [0, 1, 2, 3].map((index) => ({ x: 164 - index * 58, isLeaf: index % 3 === 1, fall: 0, count: index }));

	enter() {}
	touch(x: number, y: number) {
		nudge(this.berries, x, y);
	}
	step() {
		this.time += tick;
		for (const item of this.cargo) {
			const edge = item.isLeaf ? 118 : 196;
			if (item.x < edge) item.x += 25 * tick;
			else if (item.isLeaf) {
				item.fall += tick;
				if (item.fall > 2.2) this.renew(item);
			} else {
				for (let index = 0; index < 7; index++) this.berries.push(grain(224 + (index % 3) * 17.5, 72 + Math.floor(index / 3) * 17.5, 8.5));
				this.renew(item);
			}
		}
		stepGrains(this.berries, { pull: () => 620, glide: 0.985, confine: (item) => {
			// La grappe quitte la table ; les bords du panier s'évasent.
			item.x = Math.max(item.x, 208 + item.r);
			if (item.y > 150) {
				const lean = (item.y - 166) * 0.17;
				item.x = clamp(item.x, 212 + lean + item.r, 344 - lean - item.r);
			}
			item.y = Math.min(item.y, 262 - item.r);
		} });
		// Le panier reste plein : le dessus arrive, le fond s'en va, caché par l'osier.
		if (this.berries.length > 52) {
			const deepest = this.berries.reduce((low, item) => (item.y > low.y ? item : low));
			this.berries.splice(this.berries.indexOf(deepest), 1);
		}
	}
	/** La vigne court au-dessus, d'un bord à l'autre ; ses feuilles bougent à peine. */
	private drawVine(brush: Brush) {
		const { ctx } = brush;
		brush.fine('M-40 6H400');
		brush.line('M-40 14C30-8 70 30 130 10S250-6 300 12S370 4 400 10', 5, '#5e443b');
		for (const [index, x] of [104, 190, 262, 330].entries()) {
			ctx.save();
			ctx.translate(x, 34 + (index % 2) * 4);
			ctx.scale(0.82, 0.82);
			brush.line('M0-14V-30', 2.2);
			for (const [bx, by] of [[0, 30], [-8, 16], [8, 16], [-16, 1], [0, 2], [16, 1], [-9, -13], [9, -13]]) brush.grain(grain(bx, by, 8.5));
			ctx.restore();
		}
		for (let index = 0; index < 10; index++) {
			ctx.save();
			ctx.translate(-14 + index * 42, 8 + (index % 3) * 5);
			ctx.rotate(Math.sin(this.time * 0.9 + index) * 0.05 + ((index % 3) - 1) * 0.5);
			brush.shape(vineLeaf(0, 0, 180, 40), index % 4 === 2 ? '#8f8a58' : '#7d7a4b');
			brush.line('M0 0V26M0 7l10 12M0 7l-10 12', 1.2, '#ede7e0');
			ctx.restore();
		}
	}
	private renew(item: (typeof this.cargo)[number]) {
		item.count += 4;
		item.x = Math.min(...this.cargo.map(({ x }) => x)) - 58;
		item.isLeaf = item.count % 3 === 1;
		item.fall = 0;
	}
	draw(brush: Brush) {
		const { ctx, matter } = brush;
		const turn = this.time * 2.4;
		this.drawVine(brush);
		brush.line(`M34 138V${floor}M180 138V${floor}M34 214H180`);
		brush.shape('M14 118H196a9 9 0 0 1 0 20H14a9 9 0 0 1 0-20z');
		for (let index = 0; index < 8; index++) {
			const x = 18 + index * 25;
			brush.fine(`M${x + 6} 128a6 6 0 1 0-12 0 6 6 0 1 0 12 0M${x} 128l${Math.cos(turn) * 6} ${Math.sin(turn) * 6}`);
		}
		for (const { x, isLeaf, fall, count } of this.cargo) {
			ctx.save();
			ctx.globalAlpha *= clamp((x - 8) / 5, 0, 1) * clamp((2.2 - fall) * 2, 0, 1);
			// Coupée sur la vigne, la grappe tombe sur la table.
			const height = 58 * (1 - clamp((x - 18) / 16, 0, 1) ** 2);
			if (isLeaf) {
				// Elle quitte la table par le côté et tombe en planant.
				const down = Math.min(floor - 18, 108 - height + fall * fall * 78);
				ctx.translate(x + (fall ? Math.sin(fall * 5) * 11 : 0), down);
				ctx.rotate((down >= floor - 18 ? 1.5 : Math.sin(fall * 4) * 0.6) + count);
				brush.fill(vineLeaf(0, 16, 0, 36), '#7d7a4b');
				brush.line('M0 16V-6M0 4l8-8M0 4l-8-8', 1.3, '#ede7e0');
			} else {
				ctx.translate(x, 92 - height);
				brush.line('M-16-8q-9-8-15-5', 2.2);
				for (const [bx, by] of [[-11, 12], [4, 13], [19, 14], [-14, -1], [1, -1], [15, 1], [-4, -13], [10, -11]]) brush.grain(grain(bx, by, 8.5), matter.skin);
			}
			ctx.restore();
		}
		brush.line('M218 170C196 140 214 120 232 142M338 170C360 140 342 120 324 142');
		for (const item of this.berries) brush.grain(item);
		brush.shape('M210 172H346L330 278q-1 6-7 6H233q-6 0-7-6z');
		brush.within('M210 172H346L330 278q-1 6-7 6H233q-6 0-7-6z', () => {
			for (let index = -1; index < 9; index++) brush.fine(`M${214 + index * 17} 172l26 114M${222 + index * 17} 172l-26 114`);
		});
		brush.shape('M207 166H349q4 5 0 11H207q-4-6 0-11z');
		brush.fill(vineLeaf(278, 182, 180, 64), '#651B1B');
		brush.line('M278 201V246M278 201l17 22M278 201l-17 22', 1.8, paperLine);
		brush.label('tri', 66, 200, 112, 176 + Math.sin(this.time) * 2, 'right');
	}
}

/** La cuve : foulage, cuvaison, saignée, débourbage, fermentation. Elle reste, c'est le vin qui change. */
class Vat implements Station {
	private scene: WinemakingScene = 'crush';
	private time = 0;
	private level = 0.2;
	private hue = 0;
	private clarity = 0;
	private bucket = 0;
	private turn = 0;
	private readonly surface = new Surface();
	private berries: Grain[] = [];
	private skins: Grain[] = [];
	private specks = Array.from({ length: 80 }, (_, index) => ({ ...scatter(index, 0.3), depth: 0, size: 1.3 + (index % 4) * 0.7 }));
	private readonly bubbles = Array.from({ length: 34 }, (_, index) => ({ ...scatter(index, 0.6), size: 1.6 + (index % 4) * 0.9 }));
	private static readonly inside = 'M84 98H276V254q0 16-16 16H100q-16 0-16-16z';

	constructor(private readonly style: WineStyle) {}

	private get top() {
		return 270 - this.level * 166;
	}
	enter(scene: WinemakingScene) {
		if (scene === this.scene && this.time) return;
		const isFirst = !this.time;
		this.scene = scene;
		this.time = 0;
		if (scene === 'crush') {
			this.skins = [];
			this.berries = Array.from({ length: 16 }, (_, index) => grain(150 + (index % 5) * 15, 18 - Math.floor(index / 5) * 15, 8.5));
			this.level = 0.16;
			this.hue = 0;
		}
		if (scene === 'macerate' || scene === 'steep') {
			this.berries = [];
			while (this.skins.length < 62) {
				const { x, y } = scatter(this.skins.length, 0.13);
				this.skins.push(grain(96 + x * 168, 150 + y * 110, 8, 1, x * 6));
			}
			this.hue = scene === 'steep' ? 0.25 : 0.1;
			this.bucket = 0;
			if (isFirst) this.level = 0.7;
		}
		if (scene === 'settle' || scene === 'ferment') {
			this.berries = [];
			this.skins = [];
			this.hue = 0;
			if (isFirst) this.level = 0.7;
			this.clarity = 0;
			for (const speck of this.specks) speck.depth = 0;
		}
		this.surface.splash(0.3, 2.5);
	}
	touch(x: number, y: number) {
		this.surface.splash(clamp((x - 84) / 192, 0, 1), 4);
		nudge(this.skins, x, y);
		nudge(this.berries, x, y);
	}
	/** Où en est le chapeau qu'on enfonce : 0 en haut, 1 au plus bas. */
	private get plunge() {
		const beat = this.time % 7;
		return beat < 2.2 ? 0 : beat < 4 ? ease((beat - 2.2) / 1.8) : beat < 5.6 ? 1 - ease((beat - 4) / 1.6) : 0;
	}
	step() {
		this.time += tick;
		const goal = { crush: Math.min(0.56, 0.16 + this.time * 0.035), macerate: 0.8, steep: Math.max(0.52, 0.74 - this.time * 0.012), settle: 0.78, ferment: 0.78 }[this.scene as 'crush'] ?? 0.7;
		this.level += (goal - this.level) * 0.03;
		this.surface.step();
		if (this.scene === 'crush') this.crush();
		else {
			const speed = { macerate: 0.11, ferment: 0.13, steep: 0.05 }[this.scene as 'macerate'] ?? 0;
			this.hue = Math.min(this.scene === 'steep' ? 0.85 : 1, this.hue + speed * tick);
		}
		if (this.scene === 'steep') this.bucket = Math.min(0.86, this.bucket + 0.055 * tick);
		if (this.scene === 'settle') {
			this.clarity = ease((this.time % 16) / 11);
			// Une fois le jus clair, on remue et tout recommence.
			if (this.time % 16 < tick) for (const speck of this.specks) speck.depth = 0;
			for (const speck of this.specks) speck.depth = Math.min(1, speck.depth + (0.05 + speck.size * 0.022) * tick * 1.7);
		}
		if (this.scene === 'ferment' || this.scene === 'macerate') if (Math.random() < 0.12) this.surface.splash(Math.random(), -0.35);
		const { top } = this;
		const isFloating = this.scene === 'macerate';
		const press = isFloating ? top - 26 + this.plunge * 74 : -Infinity;
		const keep = box(86, 274, top - (isFloating ? 6 : 0), 268);
		stepGrains(this.skins, {
			glide: 0.9,
			pull: (item) => (item.y < top ? 420 : isFloating ? -150 : this.scene === 'steep' ? Math.sin(this.time * 0.5 + item.x * 0.05) * 40 : 46),
			confine: (item) => {
				if (item.y < top - 4 && !isFloating) {
					item.x = clamp(item.x, 92, 268);
					return;
				}
				keep(item);
				// Le pigeage enfonce les peaux sous le jus.
				if (item.x > 128 && item.x < 232 && item.y < press + 12) item.y = press + 12;
			}
		});
	}
	private crush() {
		this.turn += 1.5 * tick;
		if (this.berries.length < 18 && this.time % 0.42 < tick) this.berries.push(grain(140 + Math.random() * 80, -14, 8.5));
		stepGrains(this.berries, { pull: () => 560, glide: 0.98, confine: (item) => {
			// La trémie se resserre vers les rouleaux.
			const reach = clamp(62 - (item.y + 10) * 0.62, 12, 70);
			if (item.y < 74) item.x = clamp(item.x, 180 - reach, 180 + reach);
			for (const middle of [155, 205]) {
				const [dx, dy] = [item.x - middle, item.y - 78];
				const gap = Math.hypot(dx, dy);
				const room = 23 + item.r * (1 - item.flat * 0.85);
				if (gap < room && gap > 0) {
					item.x = middle + (dx / gap) * room;
					item.y = 78 + (dy / gap) * room;
				}
			}
			// Entre les rouleaux, la baie s'écrase et passe.
			if (Math.abs(item.x - 180) < 15 && item.y > 52) {
				item.flat = Math.min(1, item.flat + 0.05);
				item.y += 0.32;
				item.x += (180 - item.x) * 0.1;
			}
		} });
		for (const berry of this.berries.filter(({ y }) => y > 96)) {
			this.berries.splice(this.berries.indexOf(berry), 1);
			const skin = grain(berry.x, berry.y, 8, 1, Math.random() * 6);
			skin.px = skin.x - (Math.random() - 0.5) * 2.4;
			this.skins.push(skin);
			this.surface.splash(0.5, 1.6);
		}
		if (this.skins.length > 44) this.skins.splice(0, 1);
	}
	draw(brush: Brush) {
		const { matter } = brush;
		const { scene, top, time } = this;
		brush.line(`M108 270l-8 ${floor - 270}M252 270l8 ${floor - 270}`);
		brush.fill(Vat.inside, paperLine);
		const target = this.style === 'white' ? matter.wine : scene === 'steep' ? matter.wine : matter.wine;
		const deep = mix(matter.juice, target, this.hue);
		// La couleur vient des peaux : elle descend du chapeau.
		const high = scene === 'macerate' ? mix(matter.juice, matter.wine, 0.45 + this.hue) : deep;
		brush.within(Vat.inside, () => {
			brush.liquid(84, 276, top, 272, this.surface, high, scene === 'macerate' ? mix(matter.juice, matter.wine, this.hue * 1.25 - 0.25) : deep);
			if (scene === 'settle') this.drawSpecks(brush);
			for (const [index, skin] of this.skins.entries()) brush.grain(skin, matter.skin, index === 0 && scene === 'crush' ? 0.5 : 1);
			if (scene === 'macerate' || scene === 'ferment') this.drawBubbles(brush);
			brush.gleam(98, 250, 60, 0.3);
			brush.gleam(110, 256, 92, 0.3);
		});
		if (scene === 'macerate') {
			const y = top - 26 + this.plunge * 74;
			const grip = Math.max(16, y - 120);
			brush.line(`M180 ${grip}V${y}`, 5);
			brush.line(`M180 ${grip}V${y}`, 1.6, paperLine);
			brush.shape(`M128 ${y}H232v8H128z`, '#CDBFB2');
		}
		brush.line('M84 98V254q0 16 16 16H260q16 0 16-16V98M76 98h16M268 98h16');
		if (scene === 'crush') this.drawCrusher(brush);
		if (scene === 'macerate' || scene === 'ferment') this.drawGas(brush);
		if (scene === 'crush') {
			brush.label('peaux', 292, 232, 262, 240);
			brush.label('et jus', 292, 250);
		}
		if (scene === 'macerate') {
			brush.label('peaux', 292, top + 18, 262, top + 14);
			brush.label('jus', 292, 226, 262, 222);
		}
		if (scene === 'ferment') {
			brush.label('levures', 70, 196, 100, 200, 'right');
			brush.label('et sucres', 70, 214, undefined, undefined, 'right');
		}
		if (scene === 'settle') {
			brush.label('bourbes', 70, 258, 104, 262, 'right');
			this.drawCold(brush);
		}
		if (scene === 'steep') {
			brush.shape('M84 226H60v-7H50v22H84z', '#CDBFB2');
			const wine = mix(matter.juice, matter.wine, this.hue);
			const rise = 278 - this.bucket * 26;
			brush.pour(54, 241, rise, 6 * ease(time * 2), time, wine);
			brush.fill(`M28 ${rise}H80V278q0 4-4 4H32q-4 0-4-4z`, wine);
			brush.line('M26 250V276q0 8 8 8H74q8 0 8-8V250');
			brush.label('jus rosé', 50, 208, undefined, undefined, 'center');
			brush.label('peaux', 292, 196, 262, 204);
			brush.label('et jus', 292, 214);
		}
	}
	private drawSpecks(brush: Brush) {
		const { top } = this;
		brush.ctx.globalAlpha *= 1;
		brush.fill(`M84 ${top + 4}H276V272H84z`, `rgb(125 98 72 / ${0.32 * (1 - this.clarity)})`);
		for (const { x, y, depth, size } of this.specks) {
			const from = top + 8 + y * (252 - top);
			const rest = 268 - size - ((x * 37) % 1) * 9;
			brush.dot(90 + x * 180 + Math.sin(this.time + y * 9) * 4 * (1 - depth), from + (rest - from) * ease(depth), size, brush.matter.speck);
		}
	}
	private drawBubbles(brush: Brush) {
		const { top } = this;
		for (const { x, y, size } of this.bubbles) {
			const part = (this.time * (0.16 + size * 0.03) + y) % 1;
			const strength = Math.sin(part * Math.PI) * Math.min(1, this.time);
			brush.bubble(92 + x * 176 + Math.sin(this.time * 2 + y * 20) * 3, 266 - part * (262 - top), size * (0.7 + part * 0.6), 0.85 * strength);
		}
	}
	private drawGas(brush: Brush) {
		for (const [index, x] of [236, 256, 276].entries()) {
			const part = (this.time * 0.42 + index * 0.33) % 1;
			brush.ctx.save();
			brush.ctx.globalAlpha *= Math.sin(part * Math.PI);
			brush.line(`M${x} ${88 - part * 34}v-18m-5 6l5-6 5 6`, 2);
			brush.ctx.restore();
		}
		brush.label('gaz carbonique', 256, 26, undefined, undefined, 'center');
	}
	private drawCold(brush: Brush) {
		brush.shape('M306 116a9 9 0 0 1 18 0V206a16 16 0 1 1-18 0z');
		const mercury = 172 - Math.sin(this.time * 0.8) * 3;
		brush.fill(`M311 ${mercury}h8V212h-8z`, '#651B1B');
		brush.dot(315, 219, 9.5, '#651B1B');
		brush.fine('M324 128h7M324 142h7M324 156h7M324 170h7M324 184h7');
		brush.label('5 à 10 °C', 323, 94, undefined, undefined, 'center');
		brush.label('12 à 24 h', 318, 256, undefined, undefined, 'center');
	}
	private drawCrusher(brush: Brush) {
		for (const item of this.berries) brush.grain(item);
		brush.line('M112 2L146 58M248 2L214 58');
		for (const [index, x] of [155, 205].entries()) {
			brush.shape(`M${x - 22} 78a22 22 0 1 0 44 0a22 22 0 1 0-44 0z`);
			for (let spoke = 0; spoke < 5; spoke++) {
				const angle = (index ? -1 : 1) * this.turn + (spoke * Math.PI) / 5;
				const [dx, dy] = [Math.cos(angle) * 22, Math.sin(angle) * 22];
				brush.fine(`M${x - dx} ${78 - dy}L${x + dx} ${78 + dy}`);
			}
			brush.dot(x, 78, 4, '#000');
		}
		for (let index = 0; index < 3; index++) {
			const part = (this.time * 1.5 + index / 3) % 1;
			brush.drop(172 + index * 8, 100 + part * part * Math.max(20, this.top - 104), 3, brush.matter.juice);
		}
	}
}

/** Le pressoir. Pour le rouge, le vin de goutte a coulé seul ; la presse tire le reste du marc. */
class Press implements Station {
	private time = 0;
	private skins: Grain[];
	private tub = 0;
	private drops: { x: number; y: number; speed: number }[] = [];
	private readonly surface = new Surface();

	constructor(private readonly style: WineStyle) {
		const isWhole = style === 'white';
		this.skins = Array.from({ length: isWhole ? 40 : 62 }, (_, index) => {
			const { x, y } = scatter(index, 0.2);
			return grain(122 + x * 116, 100 + y * 100, isWhole ? 9.5 : 8.5, isWhole ? 0 : 1, x * 6);
		});
	}
	enter() {
		this.time = 0;
		this.tub = 0;
	}
	touch(x: number, y: number) {
		nudge(this.skins, x, y);
		this.surface.splash(0.5, 2);
	}
	/** 0 : le plateau est levé. 1 : il presse. */
	private get force() {
		const beat = this.time % 10;
		return beat < 1 ? 0 : beat < 6 ? ease((beat - 1) / 5) : beat < 8 ? 1 : 1 - ease((beat - 8) / 2);
	}
	private get plate() {
		return 86 + this.force * 58;
	}
	step() {
		this.time += tick;
		const before = this.force;
		const { plate } = this;
		if (this.time % 10 < tick) this.tub = 0;
		if (this.style === 'white') for (const item of this.skins) item.flat += (this.force * 0.8 - item.flat) * 0.03;
		stepGrains(this.skins, { pull: () => 420, glide: 0.94, confine: box(115, 245, plate + 8, 208) });
		const isRunning = before > 0.08 && this.time % 10 < 8.4;
		if (isRunning && Math.random() < 0.5) {
			const side = Math.random();
			this.drops.push({ x: 122 + side * 116, y: 150 + Math.random() * 50, speed: 0 });
		}
		for (const drop of this.drops) {
			drop.speed += 260 * tick;
			drop.y += drop.speed * tick;
		}
		this.drops = this.drops.filter(({ y }) => y < 214);
		if (isRunning) {
			this.tub = Math.min(0.9, this.tub + 0.14 * tick);
			if (Math.random() < 0.2) this.surface.splash(0.5, 0.5);
		}
		this.surface.step();
	}
	draw(brush: Brush) {
		const { matter } = brush;
		const { plate, force, time } = this;
		const flow = this.style === 'white' ? matter.juice : matter.wine;
		// Le bâti et la vis.
		brush.line(`M92 40V226M268 40V226M104 226L88 ${floor}M256 226L272 ${floor}`);
		brush.shape('M82 34Q180 16 278 34v14Q180 30 82 48z', '#CDBFB2');
		brush.line(`M180 ${plate - 82}V${plate}`, 8);
		brush.line(`M180 ${plate - 82}V${plate}`, 4, paperLine);
		for (let y = plate - 76; y < plate - 4; y += 8) brush.fine(`M176.500 ${y + 3}l7-4`);
		const swing = Math.cos(time * 1.3 * (force > 0.98 || force === 0 ? 0 : 1)) * 50;
		brush.line(`M${180 - swing} ${plate - 84}H${180 + swing}`, 5);
		brush.dot(180 - swing, plate - 84, 6, '#651B1B');
		brush.dot(180 + swing, plate - 84, 6, '#651B1B');
		// La cage et ce qu'elle retient.
		brush.fill('M112 88H248V212H112z', paperLine);
		brush.within('M112 60H248V212H112z', () => {
			brush.fill(`M112 ${212 - force * 60}H248V212H112z`, `${mix(paperLine, flow, 0.45)}`);
			for (const item of this.skins) brush.grain(item);
			for (const { x, y } of this.drops) brush.drop(x, y, 2.6, flow);
		});
		brush.shape(`M116 ${plate}H244v10H116z`, '#CDBFB2');
		for (let index = 0; index <= 8; index++) brush.line(`M${112 + index * 17} 88V212`, index % 8 ? 1.6 : 2.4);
		brush.shape('M106 104H254v7H106zM106 190H254v7H106z');
		brush.shape('M84 212H276L262 226H98z');
		// Ce qui coule.
		const rise = 280 - this.tub * 28;
		if (force > 0.08 && time % 10 < 8.8) brush.pour(200, 226, rise, 6 * ease((force - 0.08) * 4), time, flow);
		brush.within('M160 244H240V276q0 6-6 6H166q-6 0-6-6z', () => {
			if (this.tub > 0.01) brush.liquid(160, 240, rise, 284, this.surface, flow);
		});
		brush.line('M158 244V276q0 8 8 8H234q8 0 8-8V244');
		if (this.style === 'red') {
			brush.within('M26 218H78V276q0 6-6 6H32q-6 0-6-6z', () => {
				brush.liquid(26, 78, 226, 284, this.surface, flow);
				brush.gleam(36, 274, 30, 0.3);
			});
			brush.line('M24 212V276q0 8 8 8H72q8 0 8-8V212');
			brush.label('vin', 52, 186, undefined, undefined, 'center');
			brush.label('de goutte', 52, 203, undefined, undefined, 'center');
			brush.label('vin', 318, 238, undefined, undefined, 'center');
			brush.label('de presse', 318, 255, undefined, undefined, 'center');
			brush.label('marc', 296, 160, 258, 164);
		} else {
			brush.label('jus', 318, 246, undefined, undefined, 'center');
			brush.label(this.style === 'white' ? 'grappes' : 'peaux', 290, 156, 258, 164);
			if (this.style === 'white') brush.label('entières', 290, 174);
		}
	}
}

/** L'élevage : le dépôt descend, puis le soutirage passe le vin clair dans un autre fût. */
class Cask implements Station {
	private time = 0;
	private readonly surface = new Surface();
	private readonly second = new Surface();

	enter() {
		this.time = 0;
		this.surface.splash(0.4, 1.5);
	}
	touch() {
		this.surface.splash(0.5, 3);
	}
	step() {
		this.time += tick;
		this.surface.step();
		this.second.step();
		if (this.moved > 0 && this.moved < 1 && Math.random() < 0.2) this.second.splash(0.5, 0.6);
	}
	/** La part du vin déjà soutirée. */
	private get moved() {
		return ease(((this.time % 18) - 3) / 11) * (1 - ease(((this.time % 18) - 16.5) / 1.5));
	}
	draw(brush: Brush) {
		const { ctx, matter } = brush;
		const { moved, time } = this;
		const isFlowing = moved > 0.01 && moved < 0.99 && time % 18 < 15;
		const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
		const cask = (x: number, y: number, r: number, level: number, surface: Surface, hasLees: boolean) => {
			brush.shape(`M${x - r * 0.95} ${floor}l${r * 0.2} ${-r * 0.42}H${x + r * 0.75}l${r * 0.2} ${r * 0.42}z`, '#CDBFB2');
			brush.shape(ring(x, y, r));
			brush.fill(ring(x, y, r * 0.86), '#fffaf5');
			brush.within(ring(x, y, r * 0.86), () => {
				if (level > 0.02) brush.liquid(x - r, x + r, y + r * 0.86 - level * r * 1.72, y + r, surface, mix(matter.wine, '#ffffff', 0.06), matter.wine);
				if (hasLees) {
					for (let index = 0; index < 46; index++) {
						const { x: at, y: high } = scatter(index, 0.4);
						const fall = ease((time * 0.13 + high) / 1.1);
						const dx = (at - 0.5) * r * 1.3;
						const bed = y + Math.sqrt(Math.max(0, (r * 0.84) ** 2 - dx * dx)) - 2 - (index % 4) * 2.4;
						const from = y + r * 0.86 - level * r * 1.72 + 12 + high * r;
						brush.dot(x + dx, Math.max(Math.min(from, bed) + (bed - Math.min(from, bed)) * fall, 0), 1.4 + (index % 3) * 0.6, matter.speck, 0.9);
					}
				}
				brush.gleam(x - r * 0.56, y + r * 0.42, r * 0.8, 0.26);
			});
			brush.line(ring(x, y, r * 0.86));
			for (let index = 0; index < 28; index++) {
				const angle = (index / 28) * Math.PI * 2;
				brush.fine(`M${x + Math.cos(angle) * r * 0.86} ${y + Math.sin(angle) * r * 0.86}L${x + Math.cos(angle) * r} ${y + Math.sin(angle) * r}`);
			}
		};
		cask(116, 180, 92, 0.94 - moved * 0.66, this.surface, true);
		cask(290, 222, 56, 0.08 + moved * 0.84, this.second, false);
		// Le tuyau plonge au-dessus du dépôt.
		const hose = 'M116 218V72Q116 48 140 48H266Q290 48 290 72V178';
		brush.line(hose, 10);
		brush.line(hose, 6, paperLine);
		if (isFlowing) {
			ctx.save();
			ctx.setLineDash([26, 7]);
			ctx.lineDashOffset = -time * 60;
			brush.line(hose, 5, matter.wine);
			ctx.restore();
			brush.pour(290, 178, 270 - moved * 88, 5, time, matter.wine);
		}
		brush.label('soutirage', 203, 34, undefined, undefined, 'center');
		brush.label('dépôt', 116, 240, undefined, undefined, 'center', matter.onWine);
	}
}

/** Collage puis filtration : les particules s'agglomèrent, tombent, et restent sur le support. */
class Filter implements Station {
	private time = 0;
	private readonly surface = new Surface();
	private readonly clear = new Surface();

	enter() {
		this.time = 0;
	}
	touch() {
		this.surface.splash(0.5, 3);
	}
	step() {
		this.time += tick;
		this.surface.step();
		this.clear.step();
		if (Math.random() < 0.25) this.surface.splash(0.5, 0.5);
		if (Math.random() < 0.2) this.clear.splash(Math.random(), 0.3);
	}
	draw(brush: Brush) {
		const { matter } = brush;
		const { time } = this;
		const inside = 'M96 60q0-14 14-14H250q14 0 14 14V254q0 14-14 14H110q-14 0-14-14z';
		brush.line(`M116 268l-8 ${floor - 268}M244 268l8 ${floor - 268}`);
		brush.fill(inside, '#fffaf5');
		brush.within(inside, () => {
			brush.pour(180, 40, 78, 7, time, mix(matter.wine, matter.speck, 0.25));
			brush.liquid(96, 264, 74, 158, this.surface, mix(matter.wine, matter.speck, 0.42), mix(matter.wine, matter.speck, 0.2));
			for (let index = 0; index < 60; index++) {
				const { x, y } = scatter(index, 0.7);
				const part = (time * 0.075 + y) % 1;
				// Les petites se collent aux grosses en descendant.
				const lump = Math.floor(index / 5);
				const heart = 112 + scatter(lump, 0.2).x * 136;
				const gather = ease(part * 1.7);
				const spot = 104 + x * 152;
				brush.dot(spot + (heart + ((index % 5) - 2) * 3.4 - spot) * gather, 84 + ease(part * 1.15) * 62 - (index % 3) * 2.6 * gather, 1.8 + (index % 3) * 0.7, matter.speck, clamp((1 - part) * 9, 0, 1) * clamp(part * 9, 0, 1));
			}
			for (let index = 0; index < 11; index++) {
				const part = (time * 0.9 + index * 0.37) % 1;
				brush.drop(108 + index * 14.4, 172 + part * part * 26, 2.4, matter.wine);
			}
			brush.liquid(96, 264, 196, 270, this.clear, mix(matter.wine, '#ffffff', 0.12), matter.wine);
			brush.gleam(112, 256, 46, 0.36);
			brush.gleam(124, 260, 58, 0.36);
		});
		brush.fill('M96 150H264V166H96z', '#CDBFB2');
		for (let index = 0; index < 17; index++) brush.fine(`M${99 + index * 10} 165l5-14`);
		brush.line('M96 150H264M96 166H264');
		brush.line(inside);
		brush.shape('M150 36H210V46H150z', '#CDBFB2');
		brush.line('M180 36V8H128', 10);
		brush.line('M180 38V8H126', 6, mix(matter.wine, matter.speck, 0.25));
		brush.shape('M264 226h22v-8h10v26H264z', '#CDBFB2');
		brush.pour(291, 244, floor, 6, time, matter.wine);
		brush.label('particules', 82, 118, 114, 122, 'right');
		brush.label('support', 278, 162, 262, 158);
	}
}

/** La mise en bouteille : une bouteille avance, se remplit, reçoit son bouchon puis son étiquette. */
class Bottling implements Station {
	private time = 0;
	private static readonly glass = 'M-9 0V38C-9 62-26 66-26 92V178q0 8 8 8H18q8 0 8-8V92C26 66 9 62 9 38V0z';

	enter() {
		this.time = 0;
	}
	touch() {}
	step() {
		this.time += tick;
	}
	draw(brush: Brush) {
		const { ctx, matter } = brush;
		const pace = 3.6;
		const [turn, beat] = [Math.floor(this.time / pace), this.time % pace];
		const glide = ease((beat - 2.5) / 1.1);
		const fill = ease(beat / 2.3);
		const gap = 92;
		// Le tapis.
		brush.shape(`M-140 ${floor - 22}H500v14H-140z`, '#CDBFB2');
		for (let index = -5; index < 17; index++) brush.fine(`M${index * 30 + ((turn * gap + glide * gap) % 30) - 6} ${floor - 9}l5-12`);
		brush.line(`M40 ${floor - 8}V${floor}M180 ${floor - 8}V${floor}M320 ${floor - 8}V${floor}`);
		for (let place = -3; place <= 3; place++) {
			const x = 134 + place * gap + glide * gap;
			// 0 : sous le bec. Avant : vide. Après : bouchée, puis étiquetée.
			const level = place < 0 ? 0 : place === 0 ? fill : 1;
			ctx.save();
			ctx.translate(x, 76);
			brush.fill(Bottling.glass, 'rgb(255 250 245 / 0.92)');
			brush.within(Bottling.glass, () => {
				const top = 184 - level * 150;
				if (level > 0) {
					brush.fill(`M-27 ${top}H27V190H-27z`, matter.wine);
					if (level < 1) brush.line(`M-27 ${top}q14 ${Math.sin(this.time * 8) * 3} 27 0t27 0`, 2, 'rgb(255 255 255 / 0.55)');
				}
				if (place === 0 && level < 1 && level > 0) brush.pour(0, -4, top, 5, this.time, matter.wine);
			});
			brush.line(Bottling.glass);
			brush.line('M-18 160V98q1-9 6-17', 3, 'rgb(255 255 255 / 0.55)');
			const corked = place > 1 ? 1 : place === 1 ? ease((beat - 0.5) / 0.7) : 0;
			if (corked > 0) {
				brush.shape(`M-7 ${-26 + corked * 14}H7V${2 + corked * 10}H-7z`, '#D9B48A');
				if (place > 1 || beat > 1.3) brush.fill('M-10.500-14H10.500V22H-10.500z', '#651B1B');
			}
			const labelled = place > 2 ? 1 : place === 2 ? ease((beat - 0.4) / 0.6) : place === 1 ? ease((beat - 1.5) / 0.6) : 0;
			if (labelled > 0) {
				ctx.globalAlpha *= labelled;
				brush.shape('M-26 108H26V154H-26z');
				for (const [kind, d] of drawings.grappe.layers) {
					if (kind === 'fine' || kind === 'gleam') continue;
					ctx.save();
					ctx.translate(-15, 114);
					ctx.scale(0.235, 0.235);
					if (kind === 'line') brush.line(d, 6, '#651B1B');
					else brush.fill(d, '#651B1B');
					ctx.restore();
				}
			}
			ctx.restore();
		}
		// Le bec descend dans le goulot.
		const dip = beat < 2.4 ? ease(beat * 4) : 1 - ease((beat - 2.35) * 6);
		brush.line('M134 0V40', 12);
		brush.line('M134-2V40', 7, matter.wine);
		brush.shape(`M122 ${26 + dip * 14}h24v16h-7v16h-10v-16h-7z`, '#CDBFB2');
	}
}

export function createStation(scene: WinemakingScene, style: WineStyle): Station {
	const station = scene === 'harvest' ? new Harvest() : scene === 'press' ? new Press(style) : scene === 'age' ? new Cask() : scene === 'filter' ? new Filter() : scene === 'bottle' ? new Bottling() : new Vat(style);
	station.enter(scene);
	return station;
}
/** Deux étapes dans la même cuve se suivent sans changer de poste. */
export const vesselOf = (scene: WinemakingScene) => (['crush', 'macerate', 'steep', 'settle', 'ferment'].includes(scene) ? 'vat' : scene);
export type { Matter };
