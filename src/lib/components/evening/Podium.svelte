<script lang="ts">
	import type { Standing } from '#lib/domain/evening.ts';
	import Avatar from '../Avatar.svelte';

	/** Les trois premières places, sur des marches inclinées qui montent l'une après l'autre. */
	let { standings }: { standings: readonly Standing[] } = $props();

	const steps = $derived(
		[1, 0, 2].flatMap((place) => {
			const standing = standings[place];
			return standing ? [{ ...standing, height: [210, 150, 104][standing.rank - 1] ?? 80, delay: [900, 450, 0][place] }] : [];
		})
	);
</script>

<ol aria-label="Podium">
	{#each steps as { id, name, points, rank, height, delay } (id)}
		<li style:--delay="{delay}ms" class={['rank' + rank]}>
			<span class="face"><Avatar {name} size={rank === 1 ? 78 : 60} /></span>
			<strong>{name}</strong>
			<div class="step" style:height="{height}px"><b>{rank}</b><span>{points} points</span></div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		align-items: end;
		gap: 6px;
	}
	li {
		display: grid;
		justify-items: center;
		text-align: center;
	}
	strong {
		margin: 8px 0 2px;
		font-size: 15px;
	}
	.step {
		display: grid;
		align-content: start;
		justify-items: center;
		width: 100%;
		padding-top: 26px;
		clip-path: polygon(0 16px, 100% 0, 100% 100%, 0 100%);
		background: linear-gradient(var(--top), var(--bottom));
		transform-origin: 50% 100%;
		animation: grow 900ms var(--delay) var(--motion-ease-out) backwards;
	}
	b {
		font: 400 60px/0.9 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.step span {
		font-size: 14px;
		font-weight: 700;
	}
	.face,
	strong {
		animation: land 700ms calc(var(--delay) + 520ms) var(--motion-spring) backwards;
	}
	li {
		--top: #7a4034;
		--bottom: #2c1210;
	}
	.rank1 {
		--top: #e6b861;
		--bottom: #7c4a1c;
	}
	.rank1 .step {
		color: #2a1206;
	}
	.rank2 {
		--top: #b9b2b0;
		--bottom: #4b4341;
	}
	.rank2 .step {
		color: #1c1413;
	}
	@keyframes grow {
		from {
			transform: scaleY(0);
		}
	}
	@keyframes land {
		from {
			transform: translateY(-50px);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.step,
		.face,
		strong {
			animation: none;
		}
	}
</style>
