<script lang="ts">
	import type { RegionName } from '#lib/domain/regions.ts';
	import FranceMap from '../FranceMap.svelte';

	/** La carte à explorer : on la glisse, on l'écarte à deux doigts, on touche une région. Remplit son parent. */
	let {
		selected,
		tasted,
		isDark,
		onselect
	}: { selected: string; tasted: ReadonlySet<string>; isDark: boolean; onselect: (name: RegionName) => void } = $props();

	const still = { x: 0, y: 0, zoom: 1, isHeld: false };
	let hand = $state(still);
	let atlas: HTMLElement;
	const fingers = new Map<number, { x: number; y: number }>();
	let hasMoved = false;

	$effect(() => {
		// Une région choisie se recadre toute seule.
		void selected;
		hand = still;
	});

	/** Le milieu des doigts, mesuré depuis le coin de la carte, et leur écart. */
	function measure() {
		const points = [...fingers.values()];
		const box = atlas.getBoundingClientRect();
		const x = points.reduce((sum, point) => sum + point.x, 0) / points.length - box.x;
		const y = points.reduce((sum, point) => sum + point.y, 0) / points.length - box.y;
		return { x, y, spread: points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0 };
	}
	function press(event: PointerEvent) {
		if (!fingers.size) hasMoved = false;
		fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	}
	function drag(event: PointerEvent) {
		const last = fingers.get(event.pointerId);
		if (!last) return;
		// En dessous de quelques pixels, c'est un doigt qui touche, pas un doigt qui glisse.
		if (!hasMoved && Math.hypot(event.clientX - last.x, event.clientY - last.y) < 7) return;
		if (!hasMoved) atlas.setPointerCapture(event.pointerId);
		hasMoved = true;
		const before = measure();
		fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		const after = measure();
		const zoom = Math.min(5, Math.max(0.8, hand.zoom * (before.spread ? after.spread / before.spread : 1)));
		const ratio = zoom / hand.zoom;
		const room = { x: atlas.clientWidth * zoom * 0.6, y: atlas.clientHeight * zoom * 0.6 };
		const within = (value: number, start: number, size: number, limit: number) =>
			Math.min(limit, Math.max(size - size * zoom - limit, value * ratio + start));
		hand = {
			zoom,
			isHeld: true,
			// Le point sous les doigts reste sous les doigts.
			x: within(hand.x, after.x - before.x * ratio, atlas.clientWidth, room.x),
			y: within(hand.y, after.y - before.y * ratio, atlas.clientHeight, room.y)
		};
	}
	function release(event: PointerEvent) {
		fingers.delete(event.pointerId);
		if (!fingers.size) hand = { ...hand, isHeld: false };
	}
	/** Le doigt qui a glissé ne choisit rien. Un clic d'aide technique n'a pas de doigt : `detail` vaut 0. */
	function filterClick(event: MouseEvent) {
		if (hasMoved && event.detail) event.stopPropagation();
	}
</script>

<!-- Un raccourci tactile : la liste des noms, à côté, fait la même chose au clavier. -->
<div
	bind:this={atlas}
	role="presentation"
	onpointerdown={press}
	onpointermove={drag}
	onpointerup={release}
	onpointercancel={release}
	onclickcapture={filterClick}
>
	<FranceMap selected={selected ? [selected] : []} {tasted} {isDark} {hand} {onselect} />
</div>

<style>
	div {
		position: absolute;
		inset: 0;
		touch-action: none;
		cursor: grab;
	}
</style>
