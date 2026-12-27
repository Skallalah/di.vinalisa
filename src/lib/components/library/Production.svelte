<script lang="ts">
	import { productionLabels } from '#lib/domain/library.ts';
	import ProductionGlasses from '../guide/ProductionGlasses.svelte';
	import ShareBars from '../guide/ShareBars.svelte';
</script>

<h2>Par couleur</h2>
<ProductionGlasses production={[{ style: 'red', percent: 55 }, { style: 'white', percent: 25 }, { style: 'rose', percent: 20 }]} />
<h2>Tranquilles ou effervescents</h2>
<p>Trois quarts de vins tranquilles, un quart d’effervescents.</p>
<div aria-hidden="true"><i></i><i></i><i></i><i class="bubbles"></i></div>
<h2>Par catégorie</h2>
<ShareBars shares={productionLabels} label="Production par catégorie" />

<style>
	h2 {
		margin-top: 18px;
		font-size: 31px;
		letter-spacing: -0.03em;
	}
	h2:first-child {
		margin-top: 0;
	}
	div {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 3px;
	}
	i {
		height: 30px;
		background: var(--color-wine);
		clip-path: polygon(9px 0, 100% 0, calc(100% - 9px) 100%, 0 100%);
	}
	.bubbles {
		background: radial-gradient(circle, #fff 1.500px, transparent 2px) 0 0 / 10px 10px #c9ad5c;
	}
</style>
