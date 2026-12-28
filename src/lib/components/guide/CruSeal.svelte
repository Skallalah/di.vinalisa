<script lang="ts">
	import { cruNames, type CruRank } from '#lib/domain/cru-ranks.ts';

	/** Le sceau d'un cru, comme un cachet de cire : au trait pour un premier cru, plein pour un grand cru. */
	let { rank, size = 32, isNamed = false }: { rank: CruRank; size?: number; isNamed?: boolean } = $props();

	/** Le bord festonné d'une cire pressée : douze lobes. */
	const edge = Array.from({ length: 73 }, (_, at) => {
		const angle = (at / 72) * 2 * Math.PI;
		const reach = 18.2 + Math.cos(angle * 12) * 1.1;
		return `${at ? 'L' : 'M'}${(20 + Math.sin(angle) * reach).toFixed(2)} ${(20 - Math.cos(angle) * reach).toFixed(2)}`;
	}).join('');
</script>

<span class="seal" role={isNamed ? undefined : 'img'} aria-label={isNamed ? undefined : cruNames[rank]}>
	<svg class={rank} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
		<path d="{edge}Z" />
		<circle cx="20" cy="20" r="14.6" />
		{#if rank === 'grand'}
			<text x="20" y="25.2">GC</text>
		{:else}
			<text x="19.5" y="25.4">1<tspan dy="-4.6" font-size="8.5">er</tspan></text>
		{/if}
	</svg>
	{#if isNamed}{cruNames[rank]}{/if}
</span>

<style>
	.seal {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	path {
		fill: #fff;
		stroke: var(--color-wine);
		stroke-width: 1.5;
	}
	circle {
		fill: none;
		stroke: var(--color-wine);
		stroke-width: 0.8;
	}
	text {
		font: 500 15px var(--font-display);
		text-anchor: middle;
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
		fill: var(--color-wine);
	}
	.grand path {
		fill: var(--color-wine);
	}
	.grand circle {
		stroke: rgb(255 255 255 / 0.65);
	}
	.grand text {
		font-size: 13.5px;
		fill: #fff;
	}
</style>
