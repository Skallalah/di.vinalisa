import type { Grain, Surface } from './matter.ts';

export interface Matter {
	/** La peau, le jus tel qu'il coule, le vin, et ce qui flotte dedans. */
	skin: string;
	juice: string;
	wine: string;
	speck: string;
	/** Un mot posé sur le vin. */
	onWine: string;
}
const ink = '#000000';
const paper = '#F8F4EF';
const font = 'italic 400 16.5px "Radley", serif';

/** Le même trait que les dessins de l'app : un contour, un trait fin, des reflets obliques. */
export class Brush {
	constructor(readonly ctx: CanvasRenderingContext2D, readonly matter: Matter) {}

	line(d: string, width = 2.4, color = ink) {
		const { ctx } = this;
		ctx.strokeStyle = color;
		ctx.lineWidth = width;
		ctx.stroke(new Path2D(d));
	}
	fine(d: string) {
		this.line(d, 1.3);
	}
	fill(d: string, color: string) {
		this.ctx.fillStyle = color;
		this.ctx.fill(new Path2D(d));
	}
	/** Un objet opaque et son contour. */
	shape(d: string, color = paper) {
		this.fill(d, color);
		this.line(d);
	}
	within(d: string, draw: () => void) {
		this.ctx.save();
		this.ctx.clip(new Path2D(d));
		draw();
		this.ctx.restore();
	}
	/** Le reflet du verre, oblique comme les traits du logo. */
	gleam(x: number, y: number, length: number, alpha = 0.55) {
		this.line(`M${x} ${y}l${length * 0.4} ${-length}`, 3.4, `rgb(255 255 255 / ${alpha})`);
	}
	/** Le liquide entre deux bords, de sa surface au fond. */
	liquid(left: number, right: number, top: number, bottom: number, surface: Surface, high: string, low = high) {
		const { ctx } = this;
		const { heights } = surface;
		const at = (index: number) => left + ((right - left) * index) / (heights.length - 1);
		const crest = new Path2D();
		crest.moveTo(left, top + heights[0]);
		for (let index = 1; index < heights.length; index++) {
			const [x, y] = [at(index - 1), top + heights[index - 1]];
			crest.quadraticCurveTo(x, y, (x + at(index)) / 2, (y + top + heights[index]) / 2);
		}
		crest.lineTo(right, top + heights[heights.length - 1]);
		const body = new Path2D(crest);
		body.lineTo(right, bottom);
		body.lineTo(left, bottom);
		body.closePath();
		const tint = ctx.createLinearGradient(0, top, 0, bottom);
		tint.addColorStop(0, high);
		tint.addColorStop(1, low);
		ctx.fillStyle = tint;
		ctx.fill(body);
		ctx.strokeStyle = 'rgb(255 255 255 / 0.5)';
		ctx.lineWidth = 2;
		ctx.stroke(crest);
	}
	/** Une baie ronde et son reflet, ou sa peau vide. */
	grain({ x, y, r, turn, flat }: Grain, color = this.matter.skin, alpha = 1) {
		const { ctx } = this;
		ctx.save();
		ctx.globalAlpha *= alpha;
		ctx.translate(x, y);
		ctx.rotate(turn);
		ctx.beginPath();
		ctx.ellipse(0, 0, r, r * (1 - flat * 0.52), 0, 0, 7);
		ctx.fillStyle = color;
		ctx.fill();
		ctx.strokeStyle = 'rgb(255 255 255 / 0.42)';
		ctx.lineWidth = 1;
		ctx.stroke();
		ctx.rotate(-turn);
		ctx.beginPath();
		if (flat < 0.5) ctx.arc(0, 0, r * 0.6, 3.5, 4.5);
		ctx.strokeStyle = 'rgb(255 255 255 / 0.75)';
		ctx.lineWidth = 1.5;
		ctx.stroke();
		ctx.restore();
	}
	dot(x: number, y: number, r: number, color: string, alpha = 1) {
		const { ctx } = this;
		ctx.save();
		ctx.globalAlpha *= alpha;
		ctx.beginPath();
		ctx.arc(x, y, r, 0, 7);
		ctx.fillStyle = color;
		ctx.fill();
		ctx.restore();
	}
	bubble(x: number, y: number, r: number, alpha: number) {
		const { ctx } = this;
		ctx.beginPath();
		ctx.arc(x, y, r, 0, 7);
		ctx.strokeStyle = `rgb(255 255 255 / ${alpha})`;
		ctx.lineWidth = 1.4;
		ctx.stroke();
	}
	/** Un filet qui coule : plein, un peu vivant, plus fin en bas. */
	pour(x: number, top: number, bottom: number, width: number, time: number, color: string) {
		if (bottom <= top || width < 0.2) return;
		const sway = Math.sin(time * 9) * 0.5;
		const half = width / 2;
		this.fill(`M${x - half} ${top}C${x - half} ${(top + bottom) / 2} ${x - half * 0.6 + sway} ${bottom - 8} ${x - half * 0.7 + sway} ${bottom}H${x + half * 0.7 + sway}C${x + half * 0.6 + sway} ${bottom - 8} ${x + half} ${(top + bottom) / 2} ${x + half} ${top}Z`, color);
	}
	drop(x: number, y: number, r: number, color: string) {
		this.fill(`M${x} ${y - r * 1.9}C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.5} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * 0.5} ${x - r * 0.5} ${y - r} ${x} ${y - r * 1.9}Z`, color);
	}
	/** Un mot, relié à ce qu'il désigne. */
	label(text: string, x: number, y: number, toX?: number, toY?: number, align: 'left' | 'right' | 'center' = 'left', color = ink) {
		const { ctx } = this;
		ctx.font = font;
		ctx.textAlign = align;
		ctx.fillStyle = color;
		ctx.fillText(text, x, y);
		if (toX === undefined || toY === undefined) return;
		this.line(`M${x + (align === 'left' ? -5 : 5)} ${y - 5}L${toX} ${toY}`, 1, 'rgb(0 0 0 / 0.55)');
		this.dot(toX, toY, 1.8, ink);
	}
}
