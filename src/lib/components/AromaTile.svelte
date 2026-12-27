<script lang="ts">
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
		if (!picture) return;
		if (!isChosen) burst(picture);
		ontoggle?.();
	}

	/** L'arôme bondit et essaime : quelques copies jaillissent puis retombent. */
	function burst(origin: HTMLElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		origin.animate(
			[
				{ transform: 'none' },
				{ transform: 'translateY(6px) scale(1.12, 0.82)', offset: 0.14 },
				{ transform: 'translateY(-26px) scale(1.1, 1.24) rotate(-9deg)', offset: 0.42 },
				{ transform: 'translateY(0) scale(1.2, 0.9) rotate(4deg)', offset: 0.72 },
				{ transform: 'none' }
			],
			{ duration: motion.slow, easing: 'ease-out' }
		);
		for (let i = 0; i < 6; i++) {
			const seed = origin.firstElementChild!.cloneNode(true) as HTMLElement;
			seed.classList.add('seed');
			origin.append(seed);
			const x = (i - 2.5) * 22 + (Math.random() - 0.5) * 14;
			const rise = 58 + Math.random() * 46;
			const turn = (Math.random() - 0.5) * 420;
			seed.animate(
				[
					{ transform: 'scale(0.2)', opacity: 1 },
					{ transform: `translate(${x * 0.8}px, ${-rise}px) scale(0.42) rotate(${turn / 2}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
					{ transform: `translate(${x * 1.5}px, 46px) scale(0.24) rotate(${turn}deg)`, opacity: 0 }
				],
				{ duration: 820 + Math.random() * 260, easing: 'ease-out' }
			).onfinish = () => seed.remove();
		}
	}
</script>

{#snippet content()}
	<span class="picture" bind:this={picture}>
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
		gap: 7px;
		width: 100%;
		min-width: 0;
		padding: 5px 0;
	}
	.picture {
		position: relative;
		display: grid;
		width: var(--icon-size, 56px);
		aspect-ratio: 1;
		transition: color var(--motion-base), scale var(--motion-base) var(--motion-spring);
	}
	/* L'arôme choisi repose sur une tache de lin, le papier des infographies : son trait passe au noir. */
	.picture::before {
		content: '';
		position: absolute;
		inset: -9%;
		border-radius: 47% 53% 58% 42% / 52% 44% 56% 48%;
		background: var(--color-linen);
		scale: 0;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.chosen .picture,
	[aria-pressed='true'] .picture {
		color: var(--color-ink);
	}
	.chosen .picture::before,
	[aria-pressed='true'] .picture::before {
		scale: 1;
	}
	.picture > :global(*) {
		position: relative;
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
	}
	.picture > :global(.seed) {
		z-index: 5;
		pointer-events: none;
	}
	[aria-pressed='true'] .picture {
		scale: 0.94;
	}
	.letter {
		display: grid;
		place-items: center;
		font: italic 400 calc(var(--icon-size, 56px) * 0.7) / 1 var(--font-display);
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
