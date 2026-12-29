<script lang="ts" module>
	/** On retrouve la couleur choisie en revenant sur la fiche. */
	let lastStyle: WineStyle = 'red';
</script>

<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { winemaking, type WineStyle } from '#lib/domain/library.ts';
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import WinemakingCutaway from './WinemakingCutaway.svelte';

	/**
	 * L'infographie de la vinification, étape par étape. La coupe reste en haut pendant qu'on fait défiler ;
	 * le texte de l'étape change dessous. Les trois couleurs ont autant d'étapes : en changer garde la sienne,
	 * et on compare.
	 */
	const styles: readonly { id: WineStyle; title: string }[] = [
		{ id: 'red', title: 'des vins rouges' },
		{ id: 'white', title: 'des vins blancs' },
		{ id: 'rose', title: 'des vins rosés' }
	];
	let style = $state(lastStyle);
	const { title } = $derived(styles.find(({ id }) => id === style)!);
	const { steps } = $derived(winemaking[style]);

	let list: HTMLOListElement;
	let current = $state(0);
	/** Le rosé se fait de deux façons : la coupe montre celle qu'on touche. */
	let way = $state(0);
	const step = $derived(steps[current]);
	const scene = $derived(step.choices?.[way].scene ?? step.scene);

	function choose(next: WineStyle) {
		style = lastStyle = next;
	}
	function follow() {
		current = Math.max(0, [...list.children].findLastIndex((item) => item.getBoundingClientRect().top <= innerHeight * 0.45));
	}
	$effect(follow);
</script>

<svelte:window onscroll={follow} />

<section>
	<div class="stage">
		<h2>La vinification <em>{title}</em></h2>
		<fieldset>
			<legend class="visually-hidden">Couleur du vin</legend>
			{#each styles as { id } (id)}
				<label>
					<input class="visually-hidden" type="radio" name="vinification" checked={style === id} onchange={() => choose(id)} />
					<i style:background={wineStyles[id].color}></i>{wineStyles[id].name}
				</label>
			{/each}
		</fieldset>
		<div class="scene" data-scene={scene}><WinemakingCutaway {scene} {style} /></div>
	</div>
	<ol aria-label="Étapes" bind:this={list}>
		{#each steps as { title, text, vessels, stages, choices }, index (index)}
			<li data-page class={{ current: index === current }}>
				<p class="rank">Étape {index + 1} sur {steps.length}</p>
				<h3>{title}</h3>
				{#if vessels}<p class="vessels">{vessels}</p>{/if}
				{#if text}<p>{typeset(text)}</p>{/if}
				{#if stages}
					<ul>{#each stages as { name, formula } (name)}<li><strong>{name}</strong>{#if formula}<span>{formula}</span>{/if}</li>{/each}</ul>
				{/if}
				{#if choices}
					<div class="ways" role="group" aria-label="Deux façons de faire un rosé">
						{#each choices as choice, at (choice.title)}
							<button aria-pressed={way === at} onclick={() => (way = at)}><strong>{choice.result}</strong>{typeset(choice.text)}</button>
						{/each}
					</div>
				{/if}
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		--screen: max(540px, calc(100svh - var(--bottom-height)));
		--stage: calc(var(--screen) * 0.6);
		position: relative;
	}
	.stage {
		position: sticky;
		top: 0;
		z-index: 1;
		display: grid;
		grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr);
		height: var(--stage);
		padding: calc(16px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	h2 {
		padding-left: 52px;
		font: italic 800 clamp(23px, 7.200vw, 29px)/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-align: right;
		text-transform: uppercase;
	}
	em {
		display: block;
		margin-top: 2px;
		font: italic 400 21px/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
	fieldset {
		display: flex;
		justify-content: center;
		gap: 8px;
		margin-top: 8px;
		border: 0;
	}
	label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding-inline: 10px;
		font-weight: 600;
		cursor: pointer;
	}
	label i {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(60 20 15 / 0.35);
	}
	label::after {
		content: '';
		position: absolute;
		inset: auto 10px 4px;
		height: 3px;
		background: var(--color-wine);
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	label:has(:checked) {
		font-weight: 800;
	}
	label:has(:checked)::after {
		transform: skewX(-24deg);
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--color-terracotta);
	}
	.scene {
		min-height: 0;
		padding-block: 8px;
	}
	ol {
		margin-top: calc(-1 * var(--stage));
	}
	ol > li {
		min-height: var(--screen);
		padding: calc(var(--stage) + 10px) var(--gutter) 24px;
		scroll-snap-align: start;
		/* Le texte d'une autre étape ne passe pas sous la coupe : il s'efface avant. */
		opacity: 0;
		transition: opacity var(--motion-base);
	}
	.current {
		opacity: 1 !important;
	}
	.rank {
		font: italic 400 18px/1 var(--font-accent);
		color: #5e443b;
	}
	h3 {
		margin-top: 6px;
		font: 400 clamp(32px, 9.400vw, 40px)/1 var(--font-display);
		letter-spacing: -0.04em;
		color: var(--color-wine);
	}
	li > p:not(.rank) {
		margin-top: 10px;
		font-size: 18px;
		line-height: 1.38;
		text-wrap: pretty;
	}
	li > .vessels {
		font: italic 400 19px/1.2 var(--font-accent) !important;
		color: #5e443b;
	}
	ul {
		display: grid;
		gap: 9px;
		margin-top: 12px;
	}
	strong {
		display: block;
		font-size: 18px;
		font-weight: 700;
		line-height: 1.25;
	}
	ul span {
		font-size: 16px;
		line-height: 1.3;
	}
	.ways {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin: 14px -6px 0;
	}
	button {
		padding: 13px 14px 15px;
		font-size: 16px;
		line-height: 1.3;
		text-align: left;
		border-radius: 14px;
		background: rgb(139 104 88 / 0.13);
		transition:
			background var(--motion-base),
			color var(--motion-base);
	}
	button strong {
		margin-bottom: 5px;
	}
	@media (max-height: 720px) {
		h3 {
			font-size: 29px;
		}
		.ways {
			margin-top: 9px;
		}
		button {
			padding: 9px 12px 10px;
			font-size: 15px;
		}
		button strong {
			margin-bottom: 2px;
			font-size: 16px;
		}
		ol > li {
			padding-top: calc(var(--stage) + 2px);
		}
	}
	[aria-pressed='true'] {
		background: var(--color-wine);
		color: #fff;
	}
</style>
