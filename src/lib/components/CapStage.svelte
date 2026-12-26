<script lang="ts">
	import { onMount } from 'svelte';
	import { loadCapRenderer, type CapFace, type CapRenderer } from '#lib/caps/cap-renderer.ts';
	import CapPlate from './CapPlate.svelte';

	/** Une capsule en grand, que l'on fait tourner du doigt. Remplit son parent, carré. */
	let { face, isTossed = false }: { face: CapFace; /** Arrive en tournoyant. */ isTossed?: boolean } = $props();

	let canvas = $state<HTMLCanvasElement>();
	let isFlat = $state(false);
	let renderer: CapRenderer | undefined;
	let frame = 0;
	let previous = 0;
	let time = 0;
	const pose = { pitch: 0, yaw: 0 };
	const speed = { pitch: 0, yaw: 0 };
	let size = 1;
	let grip: { x: number; y: number; at: number } | undefined;
	let isStill = false;
	/** Tant que personne ne l'a touchée, elle se pose de face. */
	let isUntouched = true;

	function draw() {
		if (!canvas || !renderer) return;
		if (renderer.isLost()) {
			renderer = undefined;
			loadCapRenderer().then((loaded) => (renderer = loaded), () => (isFlat = true));
			return;
		}
		const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2.5));
		if (!side) return;
		if (canvas.width !== side) canvas.width = canvas.height = side;
		const image = renderer.begin(side, side);
		const drawn = side * size;
		const sway = isStill ? 0 : 1;
		renderer.draw(
			face, (side - drawn) / 2, (side - drawn) / 2, drawn,
			{ pitch: pose.pitch - 0.16 + 0.07 * sway * Math.sin(time * 0.9), yaw: pose.yaw + 0.2 * sway * Math.sin(time * 0.7) },
			0.35 * sway * Math.sin(time * 0.5)
		);
		const pen = canvas.getContext('2d')!;
		pen.clearRect(0, 0, side, side);
		pen.drawImage(image, 0, 0);
	}
	function tick(now: number) {
		const elapsed = Math.min((now - previous) / 1000, 0.033);
		previous = now;
		time += elapsed;
		size += (1 - size) * Math.min(1, elapsed * 7);
		if (!grip) {
			// Elle ralentit, puis se couche sur la face la plus proche.
			const rest = isUntouched ? 0 : Math.round((pose.yaw + speed.yaw * 0.25) / Math.PI) * Math.PI;
			speed.yaw += ((rest - pose.yaw) * 26 - speed.yaw * (isUntouched ? 7 : 3.4)) * elapsed;
			speed.pitch += (-pose.pitch * 40 - speed.pitch * 7) * elapsed;
			pose.yaw += speed.yaw * elapsed;
			pose.pitch += speed.pitch * elapsed;
		}
		draw();
		frame = requestAnimationFrame(tick);
	}
	function grab(event: PointerEvent) {
		isUntouched = false;
		grip = { x: event.clientX, y: event.clientY, at: event.timeStamp };
		speed.yaw = speed.pitch = 0;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}
	function turn(event: PointerEvent) {
		if (!grip) return;
		const elapsed = Math.max(8, event.timeStamp - grip.at) / 1000;
		const [yaw, pitch] = [(event.clientX - grip.x) * 0.012, (event.clientY - grip.y) * 0.012];
		pose.yaw += yaw;
		pose.pitch = Math.max(-1.1, Math.min(1.1, pose.pitch + pitch));
		speed.yaw = Math.max(-22, Math.min(22, speed.yaw * 0.5 + (yaw / elapsed) * 0.5));
		grip = { x: event.clientX, y: event.clientY, at: event.timeStamp };
		if (isStill) draw();
	}

	onMount(() => {
		let isGone = false;
		isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		loadCapRenderer().then(
			(loaded) => {
				if (isGone) return;
				renderer = loaded;
				if (isStill) return draw();
				size = isTossed ? 0.12 : 0.7;
				pose.yaw = isTossed ? -Math.PI * 6 : -Math.PI * 0.9;
				pose.pitch = isTossed ? 1 : 0;
				speed.yaw = isTossed ? 24 : 4;
				previous = performance.now();
				frame = requestAnimationFrame(tick);
			},
			() => (isFlat = true)
		);
		return () => {
			isGone = true;
			cancelAnimationFrame(frame);
		};
	});
</script>

<div class="stage" role="presentation" onpointerdown={grab} onpointermove={turn} onpointerup={() => (grip = undefined)} onpointercancel={() => (grip = undefined)}>
	{#if isFlat}<CapPlate {face} />{:else}<canvas bind:this={canvas} aria-hidden="true"></canvas>{/if}
</div>

<style>
	.stage {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		touch-action: none;
		cursor: grab;
	}
	canvas {
		width: 100%;
		height: 100%;
	}
</style>
