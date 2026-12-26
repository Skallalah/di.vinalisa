import { motion } from '../design/tokens.ts';

const selector = '[data-bottle]';

/** Position de chaque bouteille à l'écran, à relever avant de changer de page. */
export function measureBottles(): Map<string, DOMRect> {
	return new Map(
		[...document.querySelectorAll<HTMLElement>(selector)].map((element) => [
			element.dataset.bottle!,
			element.getBoundingClientRect()
		])
	);
}

/** Fait partir chaque bouteille présente sur les deux écrans de son ancienne position. */
export function flyBottlesFrom(origins: Map<string, DOMRect>) {
	for (const element of document.querySelectorAll<HTMLElement>(selector)) {
		const from = origins.get(element.dataset.bottle!);
		const to = element.getBoundingClientRect();
		if (!from || !to.height) continue;
		const isOnScreen = to.right > 0 && to.left < innerWidth;
		if (!isOnScreen) continue;
		const x = from.left + from.width / 2 - (to.left + to.width / 2);
		const y = from.bottom - to.bottom;
		element.animate(
			{
				transformOrigin: ['50% 100%', '50% 100%'],
				transform: [`translate(${x}px, ${y}px) scale(${from.height / to.height})`, 'none']
			},
			{ duration: motion.slow, easing: motion.easeOut }
		);
	}
}

const bandSelector = '[data-band]';

/** Place de chaque bandeau d'actu à l'écran. */
export function measureBands(): Map<string, DOMRect> {
	return new Map(
		[...document.querySelectorAll<HTMLElement>(bandSelector)].map((element) => [
			element.dataset.band!,
			element.getBoundingClientRect()
		])
	);
}

/** Le détail d'une actu s'ouvre depuis le bandeau touché, qui s'étire jusqu'à remplir l'écran. */
export function openBandFrom(origins: Map<string, DOMRect>) {
	const elements = document.querySelectorAll<HTMLElement>(bandSelector);
	const from = elements.length === 1 ? origins.get(elements[0].dataset.band!) : undefined;
	if (!from) return;
	const { top, height } = elements[0].getBoundingClientRect();
	const above = Math.max(0, from.top - top);
	const below = Math.max(0, height - (from.bottom - top));
	elements[0].animate(
		{ clipPath: [`inset(${above}px 0 ${below}px)`, `inset(0 0 ${Math.max(0, height - innerHeight)}px)`] },
		{ duration: motion.slow, easing: motion.easeOut }
	);
}
