<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import BandHeader from '#lib/components/BandHeader.svelte';
	import WineGlass from '#lib/components/WineGlass.svelte';
	import { blackMood, paperMood } from '#lib/design/palettes.ts';
	import { motion } from '#lib/design/tokens.ts';
	import { createDraft } from '#lib/domain/tasting-note.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	const choices: { color: WineColor; label: string }[] = [
		{ color: 'red', label: 'Vin rouge' },
		{ color: 'white', label: 'Vin blanc' }
	];

	// Figé à l'ouverture : créer la fiche ne doit pas faire basculer l'écran sous le doigt.
	let isResuming = $state(draftState.current !== null);
	let picked = $state<WineColor>();

	const draft = $derived(draftState.current);

	let departure: ReturnType<typeof setTimeout> | undefined;
	// Partir ailleurs pendant que le verre grandit annule le passage à la robe.
	beforeNavigate(() => clearTimeout(departure));

	function pick(color: WineColor) {
		if (picked) return;
		picked = color;
		draftState.start(color);
		const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		departure = setTimeout(() => goto('/deguster/robe'), isStill ? 0 : motion.base);
	}
	// Les verres se règlent sur la place laissée sous la manchette : ni buvant coupé ni nom sur le pied.
	let waitingHeight = $state(500);
	let choicesHeight = $state(640);
	const waitingWidth = $derived(Math.min(270, (waitingHeight - 16) / 2.3));
	const choiceWidth = $derived(Math.min(166, (choicesHeight * 0.52 - 72) / 1.5));
	function restart() {
		draftState.discard();
		isResuming = false;
	}
</script>

<svelte:head><title>Noter un vin | Di.Vinalisa</title></svelte:head>

<div class="screen">
	{#if isResuming && draft}
		<BandHeader main="Noter un vin" sub="ta fiche t’attend" />
		<div class="waiting" bind:clientHeight={waitingHeight}>
			<WineGlass robe={draft.robe} mood={paperMood} framing={{ x: 0.5, y: 0.5 - (0.35 * waitingWidth) / waitingHeight, width: waitingWidth }} />
		</div>
		<div class="resume">
			<a class="button" href="/deguster/robe">Reprendre ma fiche</a>
			<button class="button quiet" onclick={restart}>Recommencer</button>
		</div>
	{:else}
		<BandHeader main="Noter un vin" sub="lequel goûtes-tu ?" />
		<div class="choices" bind:clientHeight={choicesHeight}>
			{#each choices as { color, label } (color)}
				<button
					class={['choice', color, { picked: picked === color, dropped: picked && picked !== color }]}
					onclick={() => pick(color)}
				>
					<WineGlass
						robe={createDraft(color, '', '').robe}
						mood={picked === color || color === 'red' ? paperMood : blackMood}
						framing={{ x: 0.5, y: 0.48, width: picked === color ? choiceWidth * 1.5 : choiceWidth }}
						pourOnStart
						isInteractive={false}
					/>
					<span>{label}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		height: calc(100svh - var(--bottom-height));
		min-height: 500px;
		overflow: hidden;
		--color-paper: var(--studio);
		background: var(--studio);
	}
	.screen > :global(header) {
		position: relative;
		z-index: 2;
	}
	/* Deux pages face à face : le rouge sur papier, le blanc sur noir, tranchées en biais. */
	.choices {
		display: flex;
		flex: 1;
		min-height: 0;
		/* La manchette coupée en biais mord sur les pages. */
		margin-top: -22px;
	}
	.choice {
		position: relative;
		flex: 1 1 0;
		min-width: 0;
		overflow: hidden;
		transition:
			flex-grow var(--motion-base) var(--motion-ease-out),
			margin var(--motion-base) var(--motion-ease-out),
			clip-path var(--motion-base) var(--motion-ease-out),
			color var(--motion-base);
	}
	.white {
		margin-left: -44px;
		color: #fff;
		clip-path: polygon(44px 0, 100% 0, 100% 100%, 0 100%);
	}
	.white.picked {
		margin-left: 0;
		color: #000;
		clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
	}
	.choice.dropped {
		flex-grow: 0.0001;
		margin-left: 0;
	}
	.choice:focus-visible {
		outline-offset: -8px;
	}
	.white:focus-visible {
		/* La coupe en biais rognerait l'anneau du côté gauche. */
		outline-offset: -52px;
	}
	.choice span {
		position: absolute;
		inset: auto 0 34px;
		font: italic 800 clamp(24px, 7.400vw, 32px) / 0.95 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
		transition: opacity var(--motion-fast);
	}
	/* La coupe mord sur la page rouge : chaque nom se centre sur ce qu'il reste. */
	.red span {
		right: 36px;
	}
	.white span {
		padding-left: 24px;
	}
	.picked span,
	.dropped span {
		opacity: 0;
	}
	.waiting {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.resume {
		position: relative;
		display: grid;
		gap: 10px;
		padding: 8px var(--gutter) 34px;
	}
</style>
