<script lang="ts">
	import { grapeTraits } from '#lib/domain/library.ts';
	import Drawing from '../Drawing.svelte';
	import Infographic from './Infographic.svelte';

	/** L'infographie « Caractéristiques des cépages », posée sur le beige de la page. */
</script>

<Infographic title="Caractéristiques" sub="des cépages">
	<p><b>10 000</b> cépages</p>
	<div class="split"><span>Raisin de table</span><span>Raisin de cuve</span></div>
	<ul>
		{#each grapeTraits as { label, drawing } (label)}<li><Drawing name={drawing} size={84} />{label}</li>{/each}
	</ul>
</Infographic>

<style>
	p {
		margin-top: 22px;
		text-align: center;
		font-size: 19px;
		font-weight: 700;
	}
	b {
		font: 400 64px/1 var(--font-display);
		letter-spacing: -0.045em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	/* L'accolade bordeaux qui partage les cépages en deux. */
	.split {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-top: 10px;
		padding-top: 62px;
		font: 400 23px/1.1 var(--font-display);
		text-align: center;
	}
	.split::before,
	.split::after {
		content: '';
		position: absolute;
		border: 0 solid var(--color-wine);
	}
	.split::before {
		inset: 0 50% auto auto;
		height: 26px;
		border-right-width: 1.500px;
	}
	.split::after {
		inset: 26px 25% auto;
		height: 26px;
		border-width: 1.500px 1.500px 0;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 34px 0;
		margin-top: 40px;
		text-align: center;
	}
	li {
		flex: 0 0 33.3%;
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 12px;
		padding-inline: 5px;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.2;
	}
</style>
