<script lang="ts">
	import { appellationLevels, appellationRules } from '#lib/domain/library.ts';
	import Drawing from '../Drawing.svelte';

	/** Les règles, les trois niveaux du plus large au plus précis, puis les autres produits concernés. */
</script>

<h2>Ses critères</h2>
<ul class="rules">{#each appellationRules as rule (rule)}<li>{rule}</li>{/each}</ul>
<h2>Du plus large au plus précis</h2>
<ol>
	{#each appellationLevels as { name, text, example }, index (name)}
		<li style:--inset="{index * 9}%">
			<h3>{name}</h3>
			<p>{text}</p>
			<p class="example">{example}</p>
		</li>
	{/each}
</ol>
<div class="others">
	<h3>Autres produits concernés</h3>
	<i><Drawing name="autres-produits" size={300} /></i>
</div>

<style>
	h2 {
		margin-top: 16px;
		font-size: 34px;
		letter-spacing: -0.035em;
		color: var(--title);
	}
	.rules {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 20px;
	}
	.rules li {
		display: grid;
		align-items: center;
		min-height: 54px;
		padding-block: 8px;
		border-top: 1px solid var(--rule);
		font-weight: 600;
		line-height: 1.2;
	}
	ol {
		display: grid;
		gap: 4px;
	}
	/* Trois bandeaux qui se resserrent : l'aire, elle aussi, devient plus petite. */
	ol li {
		margin-inline: var(--inset);
		padding: 18px 20px 20px;
		background: var(--color-linen);
		text-align: center;
	}
	ol li:nth-child(2) {
		background: #d9c4b8;
	}
	ol li:nth-child(3) {
		background: var(--color-wine);
		color: #fff;
	}
	h3 {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.025em;
	}
	ol p {
		margin-top: 5px;
		line-height: 1.3;
	}
	.example {
		font: italic 400 17px/1.2 var(--font-accent);
	}
	.others {
		margin: 14px calc(-1 * var(--gutter)) 0;
		padding: 20px var(--gutter);
		background: #d8d5d1;
		text-align: center;
	}
	.others h3 {
		font-size: 22px;
	}
	/* Quatre dessins sur une même ligne : le carré est coupé à leur hauteur. */
	i {
		display: grid;
		place-content: center;
		height: 92px;
		overflow: hidden;
	}
</style>
