<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { wineMoods, eveningMood } from '#lib/design/palettes.ts';
	import { anecdotes } from '#lib/domain/anecdotes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { issues } from '#lib/domain/gazette.ts';
	import { sections } from '#lib/domain/library.ts';

	const moods = [wineMoods.white, wineMoods.red, eveningMood];
	const cover = issues[0].wines.filter(({ imagePath }) => imagePath).slice(0, 3);
</script>

<svelte:head><title>Ressources | Di.Vinalisa</title></svelte:head>

<div class="page">
	<header>
		<BrandTitle main="Les ressources" sub="à garder sous la main" />
	</header>

	<a class="quiz" href="/ressources/quiz">
		<LivingGradient palette={wineMoods.red.palette} />
		<strong>Cinq questions sur tes bouteilles</strong>
		<span>Jouer au quiz</span>
	</a>

	{#each sections as { title, subtitle, sheets }, index (title)}
		<section style:color={moods[index].textColor} style:z-index={index + 2}>
			<LivingGradient palette={moods[index].palette} />
			<h2>{title}</h2>
			<p>{subtitle}</p>
			<ul>
				{#each sheets as sheet (sheet.slug)}
					<li>
						<a href="/ressources/{sheet.slug}"><strong>{sheet.title}</strong><span>{sheet.lead}</span></a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}

	<div class="facts">
		<h2>À raconter</h2>
		<ul aria-label="Anecdotes">
			{#each anecdotes as { title, figure, text, source } (title)}
				<li>
					<b>{figure}</b>
					<h3>{typeset(title)}</h3>
					<p>{typeset(text)}</p>
					<small>{source}</small>
				</li>
			{/each}
		</ul>
	</div>

	<a class="gazette" href="/ressources/gazette">
		<h2>La Gazette</h2>
		<p>Les dégustations, racontées bouteille par bouteille.</p>
		<div class="bottles" aria-hidden="true">
			{#each cover as wine (wine.id)}<div><BottleStage {wine} /></div>{/each}
		</div>
		<span>Lire les numéros</span>
	</a>
</div>

<style>
	.page {
		overflow: clip;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
	}
	header {
		padding: calc(28px + env(safe-area-inset-top)) var(--gutter) 26px;
	}
	.quiz,
	section,
	.gazette {
		position: relative;
		display: grid;
		clip-path: polygon(0 34px, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	.quiz > :not(:global(.gradient)),
	section > :not(:global(.gradient)) {
		position: relative;
	}
	.quiz {
		gap: 20px;
		padding: 70px var(--gutter) 78px;
		color: #fff;
	}
	.quiz strong {
		font: 400 clamp(43px, 12.800vw, 62px)/0.94 var(--font-display);
		letter-spacing: -0.045em;
		text-wrap: balance;
	}
	.quiz span,
	.gazette > span {
		justify-self: start;
		padding: 14px 28px;
		border-radius: 999px;
		background: #fff;
		color: var(--color-wine);
		font-weight: 800;
	}
	section {
		margin-top: -36px;
		padding: 76px var(--gutter) 84px;
	}
	h2 {
		font-size: clamp(64px, 19.500vw, 94px);
		line-height: 0.86;
		letter-spacing: -0.055em;
	}
	section > p,
	.gazette > p {
		margin-top: 8px;
		font: italic 400 24px/1.15 var(--font-accent);
	}
	section ul {
		display: grid;
		margin-top: 26px;
	}
	section li a {
		display: grid;
		gap: 2px;
		padding-block: 10px;
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	section li a:active {
		transform: translateX(12px);
	}
	section li strong {
		font: 400 32px/1.02 var(--font-display);
		letter-spacing: -0.03em;
	}
	section li span {
		font-weight: 500;
	}
	.facts {
		padding: 26px 0 40px;
	}
	.facts > h2 {
		padding-inline: var(--gutter);
		font-size: clamp(48px, 14.500vw, 70px);
	}
	.facts ul {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.facts li {
		flex: 0 0 88%;
		padding: 24px var(--gutter) 10px;
		scroll-snap-align: start;
	}
	.facts b {
		display: block;
		font: 400 clamp(74px, 23vw, 112px)/0.9 var(--font-display);
		letter-spacing: -0.06em;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
		color: var(--color-wine);
	}
	.facts li:last-child b {
		font-size: clamp(54px, 17vw, 82px);
		line-height: 1.22;
	}
	h3 {
		margin-top: 12px;
		font-size: 28px;
		letter-spacing: -0.025em;
	}
	.facts li p {
		margin-top: 8px;
		font-size: 17px;
	}
	small {
		display: block;
		margin-top: 10px;
		font-size: 13px;
		color: var(--text-soft);
	}
	.gazette {
		padding: 84px var(--gutter) calc(56px + var(--bottom-height) - var(--tab-bar-height));
		clip-path: polygon(0 34px, 100% 0, 100% 100%, 0 100%);
		background: #000;
		color: #fff;
	}
	.bottles {
		display: flex;
		justify-content: center;
		margin: 26px 0;
	}
	.bottles div {
		width: 32%;
		height: 320px;
	}
	.bottles div:nth-child(2) {
		translate: 0 -14px;
	}
</style>
