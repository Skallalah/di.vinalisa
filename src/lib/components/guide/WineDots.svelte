<script lang="ts">
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import type { WineShare } from '#lib/domain/atlas.ts';

	/** Les couleurs de vin d'un lieu, en pastilles. Avec `isDetailed`, leur nom et leur part. */
	let { wines, isDetailed = false }: { wines: readonly WineShare[]; isDetailed?: boolean } = $props();

	const names = $derived(wines.map(({ style }) => wineStyles[style].name).join(', '));
</script>

{#if isDetailed}
	<ul aria-label="Couleurs de vin">
		{#each wines as { style, percent } (style)}
			<li><i style:background={wineStyles[style].color}></i>{wineStyles[style].name}{#if percent}<b>{percent} %</b>{/if}</li>
		{/each}
	</ul>
{:else}
	<span class="dots" role="img" aria-label={names}>
		{#each wines as { style } (style)}<i style:background={wineStyles[style].color}></i>{/each}
	</span>
{/if}

<style>
	i {
		flex: none;
		width: 13px;
		height: 13px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(60 20 15 / 0.5);
	}
	.dots {
		display: flex;
	}
	.dots i + i {
		margin-left: -4px;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		font-size: 15px;
		font-weight: 700;
	}
	li {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	li i {
		width: 17px;
		height: 17px;
	}
	b {
		font: 400 21px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
</style>
