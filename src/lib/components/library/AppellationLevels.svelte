<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { appellationLevels, appellationRules, appellationSystem } from '#lib/domain/library.ts';
	import { landPath } from '#lib/map/france.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';
	import Infographic from './Infographic.svelte';

	/** Les trois infographies des AOC, dans leur ordre : le système, les critères, la hiérarchie. */
	const bottles = [
		{ photo: 'aoc-regionale', width: 239, height: 861 },
		{ photo: 'aoc-communale', width: 183, height: 686 },
		{ photo: 'aoc-cru', width: 121, height: 439 }
	];
</script>

<Infographic title="Le système" sub="des AOC">
	<div class="text">
		<b class="year">{appellationSystem.year}</b>
		<RichText text={appellationSystem.text} />
	</div>
	<p class="chain">
		<span>Ministre de l’Agriculture</span>
		<i><svg viewBox="0 0 14 62" width="14" aria-hidden="true"><path d="M7 0v60M1 53l6 7 6-7" /></svg>nomme</i>
		<span>Président de l’INAO</span>
	</p>
	<ul class="dots text">{#each appellationSystem.duties as duty (duty)}<li><RichText text={duty} /></li>{/each}</ul>
</Infographic>

<Infographic title="Les critères" sub="des AOC">
	<div class="text"><RichText text="Les vins d’une AOC doivent respecter des **conditions de production très strictes** concernant :" /></div>
	<ul class="dots rules">{#each appellationRules as rule (rule)}<li>{rule}</li>{/each}</ul>
	<div class="others">
		<h3>Autres produits concernés</h3>
		<i><Drawing name="autres-produits" size={320} /></i>
	</div>
</Infographic>

<Infographic title="La hiérarchie" sub="des AOC">
	<p class="total">
		<svg viewBox="20 0 536 530" aria-hidden="true"><path d={landPath} /></svg>
		<span><b>315</b>vins en AOC</span>
	</p>
	<div class="climb" aria-hidden="true">
		{#each bottles as { photo, width, height }, index (photo)}
			<span style:--rise="{index * 44}px"><img src={link(`/bottles/${photo}.webp`)} alt="" {width} {height} /></span>
		{/each}
	</div>
	<ol>
		{#each appellationLevels as level (level.name)}
			<li>
				<h3>{typeset(level.name)}</h3>
				<p>{typeset(level.text)}</p>
				<p class="example">{typeset(level.example)}</p>
				{#if 'trait' in level}<p>{typeset(level.trait)}</p>{/if}
			</li>
		{/each}
	</ol>
</Infographic>

<style>
	.text {
		margin-top: 22px;
		font: 400 20px/1.36 var(--font-display);
		text-wrap: pretty;
	}
	.year {
		display: block;
		margin-block: 30px 12px;
		font: 400 76px/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	.chain {
		display: grid;
		justify-items: center;
		gap: 8px;
		margin-block: 28px;
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-wine);
	}
	.chain i {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-left: 58px;
		font: italic 400 18px/1 var(--font-accent);
		color: var(--color-ink);
	}
	.chain path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.dots {
		display: grid;
		gap: 14px;
	}
	.dots li {
		position: relative;
		padding-left: 22px;
	}
	.dots li::before {
		content: '';
		position: absolute;
		top: 0.52em;
		left: 2px;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-wine);
	}
	.rules {
		margin-top: 18px;
		font-size: 19px;
		font-weight: 700;
		line-height: 1.25;
	}
	h3 {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-wine);
	}
	.others {
		margin-top: 36px;
		text-align: center;
	}
	/* Quatre dessins sur une même ligne : le carré est coupé à leur hauteur. */
	.others i {
		display: grid;
		place-content: center;
		height: 96px;
		overflow: hidden;
	}
	.total {
		display: grid;
		place-items: center;
		width: 190px;
		margin: 20px auto 0;
	}
	.total > * {
		grid-area: 1 / 1;
	}
	.total path {
		fill: rgb(139 104 88 / 0.2);
	}
	.total span {
		display: grid;
		justify-items: center;
		font-weight: 700;
	}
	.total b {
		font: 400 60px/0.95 var(--font-display);
		letter-spacing: -0.045em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	/* La grande flèche des infographies monte derrière les trois bouteilles. */
	.climb {
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		align-items: end;
		justify-items: center;
		margin: 6px calc(-1 * var(--gutter)) 34px;
		padding: 0 10px 30px;
	}
	.climb::before {
		content: '';
		position: absolute;
		inset: 38% 0 0;
		background: rgb(139 104 88 / 0.16);
		clip-path: polygon(0 100%, 0 74%, 76% 25%, 71% 11%, 98% 13%, 90% 60%, 84% 47%, 24% 100%);
	}
	.climb span {
		position: relative;
		padding-bottom: var(--rise);
	}
	.climb img {
		width: auto;
		height: 270px;
	}
	ol {
		display: grid;
		gap: 26px;
	}
	ol p {
		margin-top: 7px;
		font-size: 17px;
		line-height: 1.42;
		text-wrap: pretty;
	}
	.example {
		font: italic 400 19px/1.3 var(--font-accent);
	}
</style>
