<script lang="ts">
	import { grapeTraits } from '#lib/domain/library.ts';
	import Drawing from '../Drawing.svelte';

	/** L'infographie « Caractéristiques des cépages ». */
</script>

<section>
	<h2>Caractéristiques<em>des cépages</em></h2>
	<p class="count"><b>10 000</b> cépages</p>
	<div class="split"><span>Raisin de table</span><span>Raisin de cuve</span></div>
	<ul>
		{#each grapeTraits as { label, drawing } (label)}<li><Drawing name={drawing} size={66} />{label}</li>{/each}
	</ul>
</section>

<style>
	section {
		margin: 14px calc(-1 * var(--gutter)) 0;
		padding-top: 28px;
		background: var(--color-linen);
		text-align: center;
	}
	h2 {
		font: italic 800 31px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	em {
		display: block;
		margin-top: 3px;
		font: italic 400 24px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
	.count {
		margin-top: 20px;
		padding: 12px;
		background: #cfcbc7;
		font-weight: 700;
	}
	.count b {
		font: 400 32px/1 var(--font-display);
		color: var(--color-wine);
	}
	/* L'accolade bordeaux qui partage les cépages en deux. */
	.split {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		padding: 60px 0 26px;
		font: 400 21px/1.1 var(--font-display);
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
		gap: 24px 0;
		padding: 28px 10px 30px;
		background: var(--color-brown);
		color: #fff;
	}
	li {
		flex: 0 0 33.3%;
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 10px;
		padding-inline: 6px;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.2;
	}
</style>
