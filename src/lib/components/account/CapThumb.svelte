<script lang="ts" module>
	import { loadCapRenderer, type CapFace } from '#lib/caps/cap-renderer.ts';

	/** Une frappe par image : une rangée de capsules se prépare sans figer la page. */
	let turn: Promise<unknown> = Promise.resolve();
	function strike(canvas: HTMLCanvasElement, face: CapFace, side: number) {
		const drawing = turn.then(async () => {
			const renderer = await loadCapRenderer();
			canvas.width = canvas.height = side;
			const image = renderer.begin(side, side);
			renderer.draw(face, 0, 0, side, { pitch: -0.16, yaw: 0.2 }, 0);
			canvas.getContext('2d')!.drawImage(image, 0, 0);
			await new Promise(requestAnimationFrame);
		});
		turn = drawing.catch(() => {});
		return drawing;
	}
</script>

<script lang="ts">
	import CapPlate from '../CapPlate.svelte';

	/** Une capsule en vignette : la vraie, dessinée une seule fois, sans mouvement. */
	let { face, size }: { face: CapFace; size: number } = $props();

	let canvas = $state<HTMLCanvasElement>();
	let isFlat = $state(false);

	$effect(() => {
		if (canvas) strike(canvas, face, Math.round(size * Math.min(devicePixelRatio, 3))).catch(() => (isFlat = true));
	});
</script>

<span aria-hidden="true" style:width="{size}px">
	{#if isFlat}<CapPlate {face} />{:else}<canvas bind:this={canvas}></canvas>{/if}
</span>

<style>
	span {
		position: relative;
		display: block;
		aspect-ratio: 1;
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
