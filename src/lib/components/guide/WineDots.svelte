<script lang="ts">
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import type { WineShare } from '#lib/domain/atlas.ts';

	/** Les couleurs de vin d'un lieu, en pastilles. Avec `isDetailed`, une vignette par couleur : son nom et sa part. */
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
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(68px, 92px);
		justify-content: center;
		text-align: center;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 7px;
		font-size: 14px;
		font-weight: 700;
	}
	li + li {
		border-left: 1px solid var(--rule);
	}
	li i {
		width: 26px;
		height: 26px;
	}
	b {
		font: 400 25px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums;
	}
</style>
