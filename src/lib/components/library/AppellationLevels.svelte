<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { appellationLevels, appellationRules, appellationSystem } from '#lib/domain/library.ts';
	import { landPath } from '#lib/map/france.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from '../Drawing.svelte';
	import RichText from '../RichText.svelte';
	import Page from './Page.svelte';

	/** Les trois infographies des AOC, page par page : le système, les critères, la hiérarchie. Une bouteille touchée donne son rang. */
	const bottles = [
		{ photo: 'aoc-regionale', width: 239, height: 861 },
		{ photo: 'aoc-communale', width: 183, height: 686 },
		{ photo: 'aoc-cru', width: 121, height: 439 }
	];
	let chosen = $state(0);
	const level = $derived(appellationLevels[chosen]);
</script>

<Page title="Le système" sub="des AOC">
	<div class="text">
		<b class="year">{appellationSystem.year}</b>
		<RichText text={appellationSystem.text} />
	</div>
	<p class="chain">
		<span>Ministre de l’Agriculture</span>
		<i><svg viewBox="0 0 14 62" width="14" aria-hidden="true"><path d="M7 0v60M1 53l6 7 6-7" /></svg>nomme</i>
		<span>Président de l’INAO</span>
	</p>
</Page>

<Page>
	<h3 class="role">L’INAO</h3>
	<ul class="dots text duties">{#each appellationSystem.duties as duty (duty)}<li><RichText text={duty} /></li>{/each}</ul>
</Page>

<Page title="Les critères" sub="des AOC">
	<div class="text"><RichText text="Les vins d’une AOC doivent respecter des **conditions de production très strictes** concernant :" /></div>
	<ul class="dots rules">{#each appellationRules as rule (rule)}<li>{rule}</li>{/each}</ul>
	<div class="others">
		<h3>Autres produits concernés</h3>
		<i><Drawing name="autres-produits" size={320} /></i>
	</div>
</Page>

<Page title="La hiérarchie" sub="des AOC">
	<div class="rise">
	<p class="total">
		<svg viewBox="20 0 536 530" aria-hidden="true"><path d={landPath} /></svg>
		<span><b>315</b>vins en AOC</span>
	</p>
	<div class="climb" role="group" aria-label="Hiérarchie des AOC">
		{#each bottles as { photo, width, height }, index (photo)}
			<button style:--rise="{index * 42}px" aria-pressed={chosen === index} aria-label={typeset(appellationLevels[index].name)} onclick={() => (chosen = index)}>
				<img src={link(`/bottles/${photo}.webp`)} alt="" {width} {height} />
			</button>
		{/each}
	</div>
	</div>
	<div class="level" aria-live="polite">
		<h3>{typeset(level.name)}</h3>
		<p>{typeset(level.text)}</p>
		<p class="example">{typeset(level.example)}</p>
		{#if 'trait' in level}<p>{typeset(level.trait)}</p>{/if}
	</div>
</Page>

<style>
	.text {
		font: 400 20px/1.36 var(--font-display);
		text-wrap: pretty;
	}
	.year {
		display: block;
		margin-bottom: 12px;
		font: 400 76px/0.9 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
		color: var(--color-wine);
	}
	.chain {
		display: grid;
		justify-items: center;
		gap: 8px;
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
		font-size: 19px;
		font-weight: 700;
		line-height: 1.25;
	}
	h3 {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-wine);
	}
	.role {
		font-size: 62px;
		text-align: center;
	}
	.duties {
		gap: 24px;
		font-size: 23px;
	}
	.others {
		text-align: center;
	}
	/* Quatre dessins sur une même ligne : le carré est coupé à leur hauteur. */
	.others i {
		display: grid;
		place-content: center;
		height: 96px;
		overflow: hidden;
	}
	.rise {
		position: relative;
	}
	.total {
		display: grid;
		place-items: center;
		width: 130px;
		position: absolute;
		top: -34px;
		left: 0;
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
		font: 400 46px/0.95 var(--font-display);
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
		margin: 0 calc(-1 * var(--gutter)) 0;
		padding: 0 22px 14px 10px;
	}
	.climb::before {
		content: '';
		position: absolute;
		inset: 38% 0 0;
		background: rgb(139 104 88 / 0.16);
		clip-path: polygon(0 100%, 0 74%, 76% 25%, 71% 11%, 98% 13%, 90% 60%, 84% 47%, 24% 100%);
	}
	.climb button {
		position: relative;
		display: grid;
		justify-items: center;
		padding-bottom: var(--rise);
	}
	.climb img {
		width: auto;
		height: clamp(140px, 25svh, 240px);
		opacity: 0.5;
		transform-origin: bottom;
		scale: 0.9;
		transition:
			opacity var(--motion-base),
			scale var(--motion-base) var(--motion-spring);
	}
	.climb [aria-pressed='true'] img {
		opacity: 1;
		scale: 1;
	}
	/* Le texte le plus long tient : changer de bouteille ne fait pas bouger la page. */
	.level {
		min-height: 214px;
	}
	.level p {
		margin-top: 6px;
		font-size: 16px;
		line-height: 1.38;
		text-wrap: pretty;
	}
	.level .example {
		font: italic 400 19px/1.3 var(--font-accent);
	}
</style>
