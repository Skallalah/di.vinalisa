<script lang="ts">
	import { appellationLevels, appellationRules } from '#lib/domain/library.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';

	/** Les règles, la hiérarchie en trois bouteilles qui montent, puis les autres produits concernés. */
	const bottles = ['aoc-regionale', 'aoc-communale', 'aoc-cru'];
</script>

<h2>Ses critères</h2>
<ul class="rules">{#each appellationRules as rule (rule)}<li>{rule}</li>{/each}</ul>
<h2>Du plus large au plus précis</h2>
<ol>
	{#each appellationLevels as { name, text, example }, index (name)}
		<li style:--rise="{(2 - index) * 46}px">
			<img src={link(`/bottles/${bottles[index]}.webp`)} alt="" />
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
	/* La hiérarchie des infographies : trois bouteilles, chacune plus haute que la précédente. */
	ol {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-inline: calc(-1 * var(--gutter));
		padding: 26px 16px 28px;
		background: linear-gradient(to top right, transparent calc(50% - 1px), rgb(139 104 88 / 0.14) 50%) var(--color-linen);
		text-align: center;
	}
	ol li {
		display: grid;
		justify-items: center;
		align-content: start;
		padding-top: var(--rise);
	}
	ol img {
		width: auto;
		height: 230px;
		margin-bottom: 16px;
	}
	h3 {
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.025em;
	}
	ol h3 {
		font-size: 20px;
		color: var(--color-wine);
	}
	ol p {
		margin-top: 5px;
		font-size: 14px;
		line-height: 1.3;
	}
	.example {
		font: italic 400 16px/1.2 var(--font-accent);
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
