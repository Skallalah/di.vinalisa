<script lang="ts">
	import type { Standing } from '#lib/domain/evening.ts';
	import Avatar from '../Avatar.svelte';

	/** Les trois premières places, sur des marches inclinées qui montent l'une après l'autre. */
	let { standings }: { standings: readonly Standing[] } = $props();

	const steps = $derived(
		[1, 0, 2].flatMap((place) => {
			const standing = standings[place];
			return standing ? [{ ...standing, height: [250, 180, 130][standing.rank - 1] ?? 100, delay: [900, 450, 0][place] }] : [];
		})
	);
</script>

<ol aria-label="Podium">
	{#each steps as { id, name, points, rank, height, delay } (id)}
		<li style:--delay="{delay}ms" class={['rank' + rank]}>
			<span class="face"><Avatar {name} size={rank === 1 ? 64 : 48} /></span>
			<strong>{name}</strong>
			<div class="step" style:height="{height}px"><b>{rank}</b><span>{points} points</span></div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		align-items: end;
	}
	li {
		display: grid;
		justify-items: center;
		min-width: 0;
		/* Les marches se chevauchent d'un biais : un seul bloc découpé. */
		margin-inline: -5px;
		text-align: center;
	}
	strong {
		margin: 8px 0 8px;
		font: 400 21px/1.05 var(--font-display);
	}
	.step {
		display: grid;
		align-content: space-between;
		justify-items: center;
		width: 100%;
		padding-block: 14px 16px;
		clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
		background: var(--step);
		color: var(--on);
		transform-origin: 50% 100%;
		animation: grow 900ms var(--delay) var(--motion-ease-out) backwards;
	}
	b {
		font: italic 800 84px/0.9 var(--font-ui);
		letter-spacing: -0.05em;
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
		--step: #34312f;
		--on: #fff;
	}
	.rank1 {
		--step: #fff;
		--on: #000;
	}
	.rank2 {
		--step: #b3afac;
		--on: #000;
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
</style>
