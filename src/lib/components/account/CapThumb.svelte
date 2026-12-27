<script lang="ts">
	import { loadCapRenderer, type CapFace } from '#lib/caps/cap-renderer.ts';
	import CapPlate from '../CapPlate.svelte';

	/** Une capsule en vignette : la vraie, dessinée une seule fois, sans mouvement. */
	let { face, size }: { face: CapFace; size: number } = $props();

	let canvas = $state<HTMLCanvasElement>();
	let isFlat = $state(false);

	$effect(() => {
		const [target, shown] = [canvas, face];
		if (!target) return;
		const side = Math.round(size * Math.min(devicePixelRatio, 3));
		loadCapRenderer().then(
			(renderer) => {
				target.width = target.height = side;
				const image = renderer.begin(side, side);
				renderer.draw(shown, 0, 0, side, { pitch: -0.16, yaw: 0.2 }, 0);
				target.getContext('2d')!.drawImage(image, 0, 0);
			},
			() => (isFlat = true)
		);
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
