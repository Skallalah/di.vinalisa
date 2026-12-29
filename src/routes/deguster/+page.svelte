<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import WineGlass from '#lib/components/WineGlass.svelte';
	import { flatMood, universes, type Mood } from '#lib/design/universes.ts';
	import { motion } from '#lib/design/tokens.ts';
	import { createDraft } from '#lib/domain/tasting-note.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { lastStepState } from '#lib/state/last-step.svelte.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';
	import { link } from '#lib/paths.ts';

	const choices: { color: WineColor; label: string }[] = [
		{ color: 'red', label: 'Vin rouge' },
		{ color: 'white', label: 'Vin blanc' }
	];

	/** Les deux moitiés de l'écran : le rose et le beige du dégradé. */
	const [beige, rose] = ['#F2E6D9', universes.tasting.palette[4]];
	const halves: Record<WineColor, Mood> = {
		red: flatMood({ ...universes.tasting, palette: [rose, rose, rose, rose, rose] }),
		white: flatMood({ ...universes.tasting, palette: [beige, beige, beige, beige, beige] })
	};

	// Figé à l'ouverture : créer la fiche ne doit pas faire basculer l'écran sous le doigt.
	let isResuming = $state(draftState.current !== null);
	let picked = $state<WineColor>();

	const draft = $derived(draftState.current);
	let height = $state(780);
	/** Sur un petit téléphone, les verres remontent : leur pied reste au-dessus de leur nom. */
	const middle = $derived(Math.min(0.52, (height - 350) / height));

	let departure: ReturnType<typeof setTimeout> | undefined;
	// Partir ailleurs pendant que le verre grandit annule le passage à la robe.
	beforeNavigate(() => clearTimeout(departure));

	function pick(color: WineColor) {
		if (picked) return;
		picked = color;
		draftState.start(color);
		const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		departure = setTimeout(() => goto(link('/deguster/robe')), isStill ? 0 : motion.base);
	}
	function restart() {
		draftState.discard();
		isResuming = false;
	}
</script>

<svelte:head><title>Noter un vin | Di.Vinalisa</title></svelte:head>

<PageMood universe="tasting">
<div class="screen">
	{#if isResuming && draft}
		<WineGlass robe={draft.robe} mood={universes.tasting} framing={{ x: 0.5, y: 0.47, width: 290 }} />
		<header><BrandTitle main="Noter un vin" sub="ta fiche t’attend" /></header>
		<div class="resume">
			<a href={link(lastStepState.resumeAt('/deguster'))}>Reprendre ma fiche</a>
			<button onclick={restart}>Recommencer</button>
		</div>
	{:else}
		<header class={{ leaving: picked }}><BrandTitle main="Noter un vin" sub="lequel goûtes-tu ?" /></header>
		<div class="choices" bind:clientHeight={height}>
			{#each choices as { color, label } (color)}
				<button
					class={['choice', { picked: picked === color, dropped: picked && picked !== color }]}
					onclick={() => pick(color)}
				>
					<WineGlass
						robe={createDraft(color, '', '').robe}
						mood={picked === color ? universes.tasting : halves[color]}
						framing={{ x: 0.5, y: middle, width: picked === color ? 250 : 166 }}
						pourOnStart
						isInteractive={false}
					/>
					<span>{label}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>
</PageMood>

<style>
	.screen {
		position: relative;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
	}
	header {
		position: absolute;
		inset: 0 0 auto;
		z-index: 1;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 0;
		pointer-events: none;
		transition: opacity var(--motion-fast);
	}
	header.leaving {
		opacity: 0;
	}
	.choices {
		display: flex;
		height: 100%;
	}
	.choice {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		overflow: hidden;
		transition: flex-grow var(--motion-base) var(--motion-ease-out);
	}
	.choice.dropped {
		flex-grow: 0.0001;
	}
	.choice:focus-visible {
		outline-offset: -8px;
	}
	.choice span {
		position: absolute;
		inset: auto 0 42px;
		font: 400 34px/1 var(--font-display);
		letter-spacing: -0.02em;
		white-space: nowrap;
		transition: opacity var(--motion-fast);
	}
	.picked span,
	.dropped span {
		opacity: 0;
	}
	.resume {
		position: absolute;
		inset: auto 0 0;
		display: grid;
		gap: 4px;
		padding: 60px var(--gutter) 34px;
		background: linear-gradient(transparent, var(--solid) 60px);
	}
	.resume > * {
		display: grid;
		place-items: center;
		min-height: 50px;
		border-radius: 999px;
		font-weight: 700;
	}
	.resume a {
		background: var(--accent);
		color: var(--on-accent);
	}
</style>
