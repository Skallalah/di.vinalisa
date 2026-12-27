<script lang="ts">
	import { aromaDrawings } from '#lib/design/aroma-drawings.ts';
	import { motion } from '#lib/design/tokens.ts';
	import AromaIcon from './AromaIcon.svelte';

	/** Un arôme et son dessin. `id` absent : arôme écrit à la main, sous son initiale. Se choisit avec `ontoggle`. */
	let {
		id,
		label,
		isChosen,
		ontoggle
	}: {
		id?: string;
		label: string;
		isChosen: boolean;
		ontoggle?: () => void;
	} = $props();

	let picture = $state<HTMLElement>();

	function toggle() {
		if (!isChosen) redraw();
		ontoggle?.();
	}

	/** L'arôme se redessine d'un trait de plume pendant que sa couleur s'étend dessous, comme une goutte sur du papier. */
	function redraw() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		picture
			?.querySelector('.line')
			?.animate(
				[{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }],
				{ duration: motion.slow * 1.4, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' }
			);
	}
</script>

{#snippet content()}
	<span class="picture" style:--aroma={id && aromaDrawings[id].colorHex} bind:this={picture}>
		{#if id}
			<AromaIcon {id} />
		{:else}
			<b class="letter">{label.charAt(0)}</b>
		{/if}
	</span>
	<span class="label">{label}</span>
{/snippet}

{#if ontoggle}
	<button class="tile" aria-pressed={isChosen} onclick={toggle}>{@render content()}</button>
{:else}
	<span class="tile chosen">{@render content()}</span>
{/if}

<style>
	.tile {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 9px;
		width: 100%;
		min-width: 0;
		padding: 7px 0;
	}
	.picture {
		position: relative;
		display: grid;
		width: var(--icon-size, 56px);
		aspect-ratio: 1;
	}
	/* L'arôme choisi repose dans un halo de sa propre couleur. */
	.picture::before {
		content: '';
		position: absolute;
		inset: -17%;
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			color-mix(in oklab, var(--aroma, var(--color-terracotta)) 34%, #fff) 72%,
			color-mix(in oklab, var(--aroma, var(--color-terracotta)) 62%, #fff) 97%,
			transparent
		);
		scale: 0;
		opacity: 0;
		transition:
			scale 900ms var(--motion-ease-out),
			opacity var(--motion-base);
	}
	.chosen .picture::before,
	[aria-pressed='true'] .picture::before {
		scale: 1;
		opacity: 1;
	}
	.picture > :global(*) {
		position: relative;
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
	}
	.letter {
		display: grid;
		place-items: center;
		font: italic 400 calc(var(--icon-size, 56px) * 0.8) / 1 var(--font-display);
	}
	.label {
		position: relative;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.1;
		text-align: center;
		overflow-wrap: anywhere;
	}
	[aria-pressed='true'] .label {
		font-weight: 800;
	}
</style>
