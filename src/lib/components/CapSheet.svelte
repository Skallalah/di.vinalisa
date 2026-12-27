<script lang="ts">
	import type { Badge } from '#lib/domain/badges.ts';
	import CapDialog from './CapDialog.svelte';
	import CapStage from './CapStage.svelte';
	import Icon from './Icon.svelte';
	import { metalNames, metalsOf } from './MetalPips.svelte';

	/** Une capsule en grand : ce qu'elle raconte, ses paliers, ce qui manque. */
	let { badge, missing = [], onclose }: { badge: Badge; missing?: readonly string[]; onclose: () => void } = $props();

	const stages = $derived(
		metalsOf(badge.steps).map((metal, index) => ({
			metal,
			goal: badge.steps[index],
			isReached: index < badge.level,
			progress: index < badge.level ? 1 : index === badge.level ? badge.count / badge.goal : 0
		}))
	);
</script>

<CapDialog label={badge.title} {onclose}>
	{#snippet children(close)}
		<button class="close icon-button" aria-label="Fermer" onclick={close}><Icon name="close" /></button>
		<div class="cap"><CapStage face={badge} /></div>
		<h2 style:--letters={Math.max(8, ...badge.title.split(/[\s-]/).map((word) => word.length))}>{badge.title}</h2>
		<p>{badge.description}</p>
		<ol>
			{#each stages as { metal, goal, isReached, progress } (metal)}
				<li class={[metal, { reached: isReached }]}>
					<strong>{metalNames[metal]}{isReached ? ', obtenue' : ''}</strong>
					<span class="bar"><i style:scale="{progress} 1"></i></span>
					<span>{Math.min(badge.count, goal)} sur {goal}</span>
				</li>
			{/each}
		</ol>
		{#if missing.length}<p class="note">Encore à goûter : {missing.join(', ')}.</p>{/if}
	{/snippet}
</CapDialog>

<style>
	.close {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 10px;
		z-index: 1;
	}
	.cap {
		flex: none;
		width: min(100%, 44dvh);
		margin-block: -10px 0;
	}
	h2 {
		font: italic 800 min(48px, 12vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.7)) / 0.95 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	p {
		max-width: 19em;
		margin-top: 12px;
		font: italic 400 21px/1.3 var(--font-accent);
		color: var(--text-soft);
		text-wrap: balance;
	}
	.note {
		margin-top: 18px;
		font-size: 19px;
	}
	ol {
		width: min(100%, 340px);
		margin-top: 22px;
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: baseline;
		gap: 7px 10px;
		padding-block: 10px 12px;
		border-top: 1px solid var(--grey-3);
		text-align: left;
		font-size: 15px;
		font-variant-numeric: tabular-nums;
		color: var(--grey-text);
	}
	li strong {
		font: 400 24px/1 var(--font-display);
	}
	.reached {
		color: var(--color-ink);
	}
	.bar {
		grid-row: 2;
		grid-column: span 2;
		height: 10px;
		margin-inline: 3px;
		overflow: hidden;
		background: var(--grey-3);
		transform: skewX(-24deg);
	}
	i {
		display: block;
		height: 100%;
		background: var(--metal);
		transform-origin: 0 50%;
		animation: fill 900ms 200ms var(--motion-ease-out) backwards;
	}
	.copper {
		--metal: #d47c55;
	}
	.silver {
		--metal: #c9c9cf;
	}
	.gold {
		--metal: #e6b24a;
	}
	@keyframes fill {
		from {
			scale: 0 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
		}
	}
</style>
