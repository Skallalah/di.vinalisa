<script lang="ts">
	import { productionLabels, vineyardFigures, vineyardGrapes } from '#lib/domain/library.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { grapeProgress } from '#lib/domain/progress.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { landPath, regionShapes } from '#lib/map/france.ts';
	import GrapeBunch from '../GrapeBunch.svelte';
	import ProductionGlasses from '../guide/ProductionGlasses.svelte';
	import ShareBars from '../guide/ShareBars.svelte';

	/** Le vignoble puis la production, sur la même page : les chiffres sur la carte, comme dans l'infographie. */
	const [onMap, others] = [vineyardFigures.slice(0, 3), vineyardFigures.slice(3)];
	const progress = $derived(grapeProgress(notebookState.wines));
	/** Les cépages les plus plantés de France, avec leur part du vignoble. */
	const bunchOf = (color: WineColor) => {
		const known = new Map([...progress[color].tasted, ...progress[color].others].map((grape) => [grape.name, grape]));
		return vineyardGrapes.flatMap(({ name, percent }) => {
			const grape = known.get(name);
			return grape ? [{ ...grape, detail: `${percent} %`, weight: percent / vineyardGrapes[0].percent }] : [];
		});
	};
	const bunches = $derived({ red: bunchOf('red'), white: bunchOf('white') });
</script>

<div class="map">
	<svg viewBox="20 0 536 530" aria-hidden="true">
		<path class="land" d={landPath} />
		{#each regionShapes as { name, path } (name)}<path class="region" d={path} />{/each}
	</svg>
	<dl>{#each onMap as { value, label } (label)}<div><dd>{typeset(value)}</dd><dt>{label}</dt></div>{/each}</dl>
</div>
<dl class="pair">{#each others as { value, label } (label)}<div><dd>{typeset(value)}</dd><dt>{label}</dt></div>{/each}</dl>

<h2>Sa production</h2>
<ProductionGlasses production={[{ style: 'red', percent: 55 }, { style: 'white', percent: 25 }, { style: 'rose', percent: 20 }]} />
<dl class="pair band">
	<div><dd>3/4</dd><dt>de vins tranquilles</dt></div>
	<div><dd>1/4</dd><dt>de vins effervescents</dt></div>
</dl>
<ShareBars shares={productionLabels} label="Production par catégorie" />

<h2>Ses cépages</h2>
<GrapeBunch grapes={bunches} sizeMeaning="Plus il est gros, plus il est planté en France" />

<style>
	h2 {
		margin-top: 16px;
		font-size: 34px;
		letter-spacing: -0.035em;
		color: var(--title);
	}
	.map {
		position: relative;
		display: grid;
		margin-inline: -8px;
	}
	.map > * {
		grid-area: 1 / 1;
	}
	.land {
		fill: #dcd8d3;
	}
	.region {
		fill: var(--color-brown);
		fill-rule: evenodd;
		opacity: 0.34;
	}
	.map dl {
		align-self: center;
		justify-self: center;
		display: grid;
		gap: 4px;
		margin-top: -6px;
	}
	.map div {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: start;
		align-items: baseline;
		gap: 8px;
	}
	dd {
		font: 400 44px/1 var(--font-display);
		letter-spacing: -0.045em;
		color: var(--accent);
	}
	.map div:last-child dd {
		font-size: 58px;
	}
	dt {
		font-weight: 700;
		line-height: 1.2;
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 18px;
	}
	.pair dt {
		margin-top: 4px;
	}
	.band {
		margin: 8px calc(-1 * var(--gutter));
		padding: 20px var(--gutter) 22px;
		background: var(--color-linen);
	}
</style>
