<script lang="ts">
	import BrandTitle from '#lib/components/BrandTitle.svelte';

	const regions = [
		'Alsace', 'Bordelais', 'Bourgogne', 'Champagne', 'Corse', 'Jura',
		'Languedoc-Roussillon', 'Loire', 'Provence', 'Rhône', 'Savoie', 'Sud-Ouest'
	];
</script>

<svelte:head><title>Régions | Di.Vinalisa</title></svelte:head>

<header>
	<BrandTitle main="Les régions" sub="du vignoble français" />
</header>
<p>La carte interactive est à venir. Elle ouvrira ces douze régions.</p>
<ul>
	{#each regions as region (region)}<li>{region}</li>{/each}
</ul>

<style>
	header {
		padding: calc(34px + env(safe-area-inset-top)) var(--gutter) 28px;
		background: var(--color-ink);
		color: #fff;
	}
	p {
		padding: 24px var(--gutter) 10px;
		max-width: 36ch;
	}
	ul {
		padding: 0 var(--gutter) 40px;
	}
	li {
		font: italic 400 clamp(32px, 9.500vw, 44px) / 1.28 var(--font-accent);
		color: var(--color-wine);
	}
</style>
