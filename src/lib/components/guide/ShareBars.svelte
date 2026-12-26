<script lang="ts">
	import type { Share } from '#lib/domain/region-guide.ts';

	/** Des parts d'un tout, une barre par ligne, chacune avec son nom et sa valeur. */
	let { shares, label }: { shares: readonly Share[]; label: string } = $props();

	const largest = $derived(Math.max(...shares.map(({ percent }) => percent)));
</script>

<ul aria-label={label}>
	{#each shares as { name, percent } (name)}
		<li>
			<span>{name}</span><b>{percent} %</b>
			<i style:width="{(percent / largest) * 100}%"></i>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		gap: 16px;
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: baseline;
		view-timeline: --bar block;
	}
	span {
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.02em;
	}
	b {
		font-size: 17px;
		font-weight: 700;
	}
	i {
		grid-column: 1 / -1;
		height: 10px;
		margin-top: 6px;
		border-radius: 0 4px 4px 0;
		background: var(--bar, currentColor);
		transform-origin: 0 50%;
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			i {
				animation: fill linear both;
				animation-timeline: --bar;
				animation-range: entry 20% cover 32%;
			}
		}
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
</style>
