<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { createGlassScene, type GlassFraming, type GlassScene } from '#lib/glass/glass-scene.ts';
	import { flatMood, universes, type Mood } from '#lib/design/universes.ts';
	import { computeRobeAppearance, type Robe, type RobeAppearance } from '#lib/domain/robe.ts';
	import LivingGradient from './LivingGradient.svelte';
	import { link } from '#lib/paths.ts';

	/**
	 * Le verre et le fond qu'on voit à travers. Remplit son parent. Glisser l'incline.
	 * Purement visuel : les réglages voisins portent les valeurs pour les lecteurs d'écran.
	 */
	let {
		robe,
		appearance = computeRobeAppearance(robe),
		mood: ownMood = universes.tasting,
		ground,
		framing,
		fill,
		pourOnStart = false,
		isInteractive = true,
		fallback,
		isLive = $bindable(true)
	}: {
		robe: Robe;
		/** Un vin hors des huit teintes de la charte : rosé, effervescent, liquoreux. */
		appearance?: RobeAppearance;
		mood?: Mood;
		/** Posé au milieu d'une page claire : la couleur de cette page. Ses bords s'y fondent, sans couture. */
		ground?: string;
		framing: GlassFraming;
		/** De 0 à 1 ; servi normalement si absent. */
		fill?: number;
		pourOnStart?: boolean;
		isInteractive?: boolean;
		/** Ce qui remplace le verre sans WebGL, quand une photo ne dirait pas la bonne chose. */
		fallback?: Snippet;
		/** Faux quand une photo remplace le verre animé. */
		isLive?: boolean;
	} = $props();

	const mood = $derived(ground ? flatMood({ ...universes.tasting, palette: [ground, ground, ground, ground, ground] }) : ownMood);

	export const swirl = () => scene?.swirl();

	let canvas = $state<HTMLCanvasElement>();
	let box = $state({ width: 0, height: 0 });
	let scene = $state.raw<GlassScene>();
	let renderer = $state<'webgl' | 'image'>('webgl');
	let dragStart: number | undefined;

	onMount(() => {
		if (!canvas) return;
		try {
			const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
			scene = createGlassScene(canvas, { reducedMotion, onUnavailable: showPhoto });
			// Taille connue dès maintenant : la première image s'affiche sans clignoter.
			if (fill !== undefined) scene.setFill(fill);
			scene.resize(canvas.clientWidth, canvas.clientHeight);
			if (pourOnStart) scene.pour();
		} catch (error) {
			console.warn(error);
			renderer = 'image';
		}
		return () => scene?.destroy();
	});

	$effect(() => scene?.setAppearance(appearance));
	$effect(() => scene?.setBackground(mood.palette, mood.isDark));
	$effect(() => {
		isLive = renderer === 'webgl';
	});
	$effect(() => scene?.setFraming(framing));
	$effect(() => {
		if (fill !== undefined) scene?.setFill(fill);
	});
	$effect(() => {
		if (box.width) scene?.resize(box.width, box.height);
	});

	function startDrag(event: PointerEvent) {
		if (!isInteractive) return;
		dragStart = event.clientX;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}
	function drag(event: PointerEvent) {
		if (dragStart !== undefined) scene?.setTilt((event.clientX - dragStart) / 210);
	}
	function endDrag() {
		dragStart = undefined;
		scene?.setTilt(0);
	}
	function showPhoto() {
		scene?.destroy();
		scene = undefined;
		renderer = 'image';
	}
</script>

<div
	class={['glass', { interactive: isInteractive, seamless: ground }]}
	style:background={mood.palette[0]}
	data-renderer={renderer}
	aria-hidden="true"
	bind:clientWidth={box.width}
	bind:clientHeight={box.height}
	onpointerdown={startDrag}
	onpointermove={drag}
	onpointerup={endDrag}
	onpointercancel={endDrag}
>
	{#if renderer === 'webgl'}
		<canvas bind:this={canvas}></canvas>
	{:else if fallback}
		{@render fallback()}
	{:else}
		<LivingGradient palette={mood.palette} />
		<img src={link(`/robes/${robe.hue}.webp`)} alt="" class={{ lit: mood.isDark }}
			style:top="calc({framing.y * 100}% - {framing.width * 0.11}px)"
			style:width="{framing.width * 1.2}px"
		/>
	{/if}
</div>

<style>
	.glass {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	/* Pas de mix-blend-mode ici : certains téléphones l'ignorent sur un dessin 3D, et laissent un fond plein. */
	.seamless {
		mask:
			linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent),
			linear-gradient(transparent, #000 7%, #000 93%, transparent);
		mask-composite: intersect;
	}
	.interactive {
		touch-action: pan-y;
		cursor: grab;
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
	img {
		position: absolute;
		left: 50%;
		border-radius: 24px;
		transform: translate(-50%, -50%) rotate(-90deg);
	}
	/* Photographié sur blanc : sur une page sombre, ce blanc devient un halo qui se fond dans la couleur. */
	.lit {
		border-radius: 0;
		mask-image: radial-gradient(closest-side, #000 74%, transparent);
	}
</style>
