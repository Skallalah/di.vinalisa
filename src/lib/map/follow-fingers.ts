import type { Attachment } from 'svelte/attachments';
import type { Grip } from './map-view.ts';

/** Avant de bouger une carte qui glisse encore, un doigt doit avoir vraiment bougé. */
const fingerSlop = 6;

export interface Fingers {
	/** Vrai quand on s'est déjà approché : un seul doigt déplace alors la carte au lieu de faire défiler la page. */
	isHeld: () => boolean;
	isGliding?: () => boolean;
	onmove: (from: Grip, to: Grip) => void;
	/** Tous les doigts sont levés, ou la molette s'est arrêtée. */
	onrelease: () => void;
}

/** Pincer et déplacer une carte. Safari zoome toute la page si le geste n'est pas retenu, ce qu'un écouteur passif ne permet pas. */
export const followFingers = ({ isHeld, isGliding, onmove, onrelease }: Fingers): Attachment<HTMLElement> => (node) => {
	let grip: Grip | undefined;
	let fingers = 0;
	let rest: ReturnType<typeof setTimeout> | undefined;
	const read = (touches: TouchList): Grip => {
		const { left, top } = node.getBoundingClientRect();
		const [a, b = a] = [...touches];
		return {
			x: (a.clientX + b.clientX) / 2 - left,
			y: (a.clientY + b.clientY) / 2 - top,
			spread: Math.max(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), 1)
		};
	};
	const hold = ({ touches }: TouchEvent) => {
		fingers = touches.length;
		grip = fingers ? read(touches) : undefined;
		if (!fingers) onrelease();
	};
	const move = (event: TouchEvent) => {
		const { touches } = event;
		// Un seul doigt fait défiler la page, sauf quand la carte est zoomée.
		if (!grip || touches.length !== fingers || (fingers < 2 && !isHeld())) return;
		event.preventDefault();
		const next = read(touches);
		if (fingers < 2 && isGliding?.() && Math.hypot(next.x - grip.x, next.y - grip.y) < fingerSlop) return;
		onmove(grip, next);
		grip = next;
	};
	// Le pavé tactile d'un ordinateur envoie son pincement comme une molette avec Ctrl.
	const wheel = (event: WheelEvent) => {
		if (!event.ctrlKey) return;
		event.preventDefault();
		const { left, top } = node.getBoundingClientRect();
		const at = { x: event.clientX - left, y: event.clientY - top, spread: 1 };
		onmove(at, { ...at, spread: Math.exp(-event.deltaY / 100) });
		clearTimeout(rest);
		rest = setTimeout(onrelease, 140);
	};
	const events = new AbortController();
	const options = { passive: false, signal: events.signal };
	node.addEventListener('touchstart', hold, options);
	node.addEventListener('touchmove', move, options);
	node.addEventListener('touchend', hold, options);
	node.addEventListener('touchcancel', hold, options);
	node.addEventListener('wheel', wheel, options);
	return () => {
		clearTimeout(rest);
		events.abort();
	};
};
