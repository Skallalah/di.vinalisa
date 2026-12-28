<script lang="ts">
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import type { WineShare } from '#lib/domain/atlas.ts';

	/** Les couleurs de vin d'un lieu, en pastilles. Avec `isDetailed`, une vignette par couleur, avec son nom. */
	let { wines, isDetailed = false }: { wines: readonly WineShare[]; isDetailed?: boolean } = $props();

	const names = $derived(wines.map(({ style }) => wineStyles[style].name).join(', '));
</script>

{#if isDetailed}
	<ul aria-label="Couleurs de vin">
		{#each wines as { style } (style)}
			<li><i style:background={wineStyles[style].color}></i>{wineStyles[style].name}</li>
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
		grid-auto-columns: minmax(50px, auto);
		justify-content: center;
		text-align: center;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 7px;
		padding-inline: clamp(5px, 2.4vw, 16px);
		font-size: 13.5px;
		font-weight: 700;
	}
	li + li {
		border-left: 1px solid var(--rule);
	}
	li i {
		width: 26px;
		height: 26px;
	}
</style>
