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
		<button class="close" aria-label="Fermer" onclick={close}><Icon name="close" /></button>
		<div class="cap"><CapStage face={badge} /></div>
		<h2>{badge.title}</h2>
		<p>{badge.description}</p>
		{#if badge.isSealed}
			<p class="note">Cette capsule arrivera avec les soirées.</p>
		{:else}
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
		{/if}
	{/snippet}
</CapDialog>

<style>
	.close {
		position: absolute;
		top: calc(16px + env(safe-area-inset-top));
		right: 16px;
		z-index: 1;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.14);
	}
	.cap {
		width: min(100%, 48dvh);
		margin-block: -10px 6px;
	}
	h2 {
		font-size: clamp(42px, 12vw, 56px);
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	p {
		max-width: 19em;
		margin-top: 12px;
		font-size: 18px;
		line-height: 1.35;
		text-wrap: balance;
	}
	.note {
		font: italic 400 19px/1.35 var(--font-accent);
	}
	ol {
		display: grid;
		gap: 12px;
		width: min(100%, 320px);
		margin-top: 24px;
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 4px 10px;
		text-align: left;
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		grid-row: 2;
		grid-column: span 2;
		height: 7px;
		border-radius: 4px;
		overflow: hidden;
		background: rgb(255 255 255 / 0.16);
	}
	i {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: linear-gradient(100deg, var(--metal), color-mix(in oklab, var(--metal), #fff 45%), var(--metal));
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
