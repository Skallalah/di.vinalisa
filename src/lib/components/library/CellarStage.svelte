<script lang="ts">
	import { onMount } from 'svelte';
	import type { WinemakingScene, WineStyle } from '#lib/domain/library.ts';
	import { createCellar, type Cellar } from '#lib/winemaking/cellar.ts';

	/** La vinification en mouvement. On y marche en faisant défiler les étapes ; la toucher remue le jus et les grains. */
	let { style, scenes, progress }: { style: WineStyle; scenes: readonly WinemakingScene[]; progress: number } = $props();
	let canvas: HTMLCanvasElement;
	let cellar = $state.raw<Cellar>();
	let width = $state(0);
	let height = $state(0);

	onMount(() => {
		const made = createCellar(canvas, { reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
		cellar = made;
		// Les mots de la cave attendent leur police.
		document.fonts.load('italic 16px Radley').then(() => made.resize(canvas.clientWidth, canvas.clientHeight));
		return made.destroy;
	});
	$effect(() => cellar?.show(style, scenes));
	$effect(() => cellar?.goTo(progress));
	$effect(() => {
		if (width && height) cellar?.resize(width, height);
	});
</script>

<div bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
	<canvas bind:this={canvas} onpointerdown={({ offsetX, offsetY }) => cellar?.touch(offsetX, offsetY)}></canvas>
</div>

<style>
	div {
		position: relative;
		height: 100%;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		touch-action: pan-y;
	}
</style>
