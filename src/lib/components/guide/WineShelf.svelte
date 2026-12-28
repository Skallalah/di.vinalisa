<script lang="ts">
	import { describeWine } from '#lib/domain/format.ts';
	import type { Wine } from '#lib/domain/wine.ts';
	import BottleStage from '../BottleStage.svelte';
	import { link } from '#lib/paths.ts';

	/** Mes bouteilles, à faire défiler, chacune menant à sa fiche. `isSmall` : en miniatures, plusieurs rangées tiennent à l'écran. */
	let { wines, label, isSmall = false }: { wines: readonly Wine[]; label: string; isSmall?: boolean } = $props();
</script>

<ul class={{ small: isSmall }} aria-label={label}>
	{#each wines as wine (wine.id)}
		<li>
			<a href={link(`/collection/${wine.id}`)} aria-label="{wine.title}, {describeWine(wine)}">
				<div><BottleStage {wine} /></div>
				<strong>{wine.title}</strong>
				<span>{describeWine(wine)}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		margin-inline: calc(-1 * var(--gutter));
		padding-inline: 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: 0 0 38%;
		view-timeline: --bottle-light inline;
	}
	a {
		display: grid;
		justify-items: center;
		gap: 3px;
		padding-inline: 6px;
		text-align: center;
	}
	div {
		height: 250px;
		margin-bottom: 14px;
	}
	strong {
		font: 400 21px/1.05 var(--font-display);
	}
	span {
		font-size: 13px;
		line-height: 1.3;
	}
	.small li {
		flex-basis: 27%;
	}
	.small div {
		height: 148px;
		margin-bottom: 9px;
	}
	.small strong {
		font-size: 16px;
	}
	.small span {
		font-size: 12px;
	}
</style>
