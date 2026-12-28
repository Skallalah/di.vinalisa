<script lang="ts">
	import type { WineColor } from '#lib/domain/wine.ts';
	import GrapeIcon from './GrapeIcon.svelte';

	/** Rouge ou blanc : le même choix, au même endroit, partout où l'on parle de raisins ou de vins. */
	let { color = $bindable(), of = 'grapes' }: { color: WineColor; of?: 'grapes' | 'wines' } = $props();

	const names = {
		grapes: { group: 'Couleur des raisins', red: 'Raisins noirs', white: 'Raisins blancs' },
		wines: { group: 'Couleur du vin', red: 'Vins rouges', white: 'Vins blancs' }
	};
</script>

<div role="group" aria-label={names[of].group}>
	{#each ['red', 'white'] as const as id (id)}
		<button aria-pressed={color === id} aria-label={names[of][id]} onclick={() => (color = id)}><GrapeIcon color={id} /></button>
	{/each}
</div>

<style>
	div {
		display: flex;
		justify-content: center;
		gap: 30px;
	}
	button {
		position: relative;
		width: 70px;
		height: 80px;
		padding: 0 5px 14px;
		opacity: 0.55;
		transition:
			opacity var(--motion-base),
			scale var(--motion-base) var(--motion-spring);
	}
	button:active {
		scale: 0.92;
	}
	[aria-pressed='true'] {
		opacity: 1;
	}
	button::after {
		content: '';
		position: absolute;
		inset: auto 12px 2px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	[aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
</style>
