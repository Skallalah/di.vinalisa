<script lang="ts" module>
	/** On retrouve la couleur choisie en revenant sur la fiche. */
	let lastStyle: WineStyle = 'red';
</script>

<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { stepDrawings, winemaking, type WineStyle } from '#lib/domain/library.ts';
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import Drawing from '../Drawing.svelte';
	import CellarStage from './CellarStage.svelte';

	/**
	 * L'infographie de la vinification, étape par étape. En haut, le parcours en miniature ; dessous, l'étape lue ; en bas, la cave,
	 * où l'on marche d'un poste à l'autre en faisant défiler. Les trois couleurs ont autant d'étapes : en changer garde la sienne,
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
	/** Le rosé se fait de deux façons : la cave montre celle qu'on touche. */
	let way = $state(0);
	const scenes = $derived(steps.map(({ scene, choices }) => choices?.[way].scene ?? scene));
	/** Où en est le défilement, d'une étape à l'autre. */
	let progress = $state(0);

	function choose(next: WineStyle) {
		style = lastStyle = next;
	}
	function follow() {
		const { top, height } = list.children[0].getBoundingClientRect();
		progress = Math.min(steps.length - 1, Math.max(0, -top / height));
		current = Math.round(progress);
	}
	$effect(follow);
	function goTo(index: number) {
		list.children[index].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}
</script>

<svelte:window onscroll={follow} />

<section data-own-path>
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
		<ol class="path" aria-label="Parcours de la vinification" style:--steps={steps.length}>
			{#each steps as { title }, index (index)}
				<li class={{ done: index < current }}>
					<button aria-label="Étape {index + 1} : {title}" aria-current={index === current ? 'step' : undefined} onclick={() => goTo(index)}>
						<Drawing name={stepDrawings[scenes[index]]} size={30} />
					</button>
				</li>
			{/each}
		</ol>
		<div class="scene" data-scene={scenes[current]}><CellarStage {style} {scenes} {progress} /></div>
	</div>
	<ol class="steps" aria-label="Étapes" bind:this={list}>
		{#each steps as { title, text, vessels, stages, choices }, index (index)}
			<li data-page class={{ current: index === current }}>
				<h3 class={{ long: title.length > 24 }}>{title}</h3>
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
		/* Du haut de l'écran au texte ; puis la place du texte, au-dessus de la cave. */
		--head: 186px;
		--text: clamp(166px, var(--screen) * 0.235, 190px);
		/* Sur un grand écran, ce qui reste d'air se répartit entre le titre, le parcours et le texte. La cave, elle, ne bouge pas. */
		--air: clamp(0px, (var(--screen) - 620px) * 0.16, 26px);
		position: relative;
	}
	.stage {
		position: sticky;
		top: 0;
		z-index: 1;
		display: grid;
		grid-template: auto auto auto minmax(0, 1fr) / minmax(0, 1fr);
		height: var(--screen);
		padding: calc(16px + env(safe-area-inset-top)) var(--gutter) 0;
		/* Elle passe devant le texte de l'étape : le doigt doit pouvoir le toucher à travers. */
		pointer-events: none;
	}
	fieldset,
	.path,
	.scene {
		pointer-events: auto;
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
		margin-top: calc(8px + var(--air) * 0.4);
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
	/* Le chemin : un trait d'une miniature à l'autre, une flèche au milieu. Il se colore à mesure qu'on avance. */
	.path {
		display: grid;
		grid-template-columns: repeat(var(--steps), 1fr);
		margin: calc(10px + var(--air) * 0.6) -12px 0;
	}
	.path li {
		position: relative;
		display: grid;
		justify-items: center;
	}
	.path li + li::before,
	.path li + li::after {
		content: '';
		position: absolute;
		top: 22px;
		left: 0;
		color: rgb(94 68 59 / 0.45);
		transition: color var(--motion-base);
	}
	.path li + li::before {
		width: 11px;
		border-top: 2px solid;
		translate: -50% -1px;
	}
	.path li + li::after {
		width: 6px;
		height: 6px;
		border: solid;
		border-width: 2px 2px 0 0;
		translate: 0 -50%;
		rotate: 45deg;
	}
	.path :is(.done + li, .done)::before,
	.path :is(.done + li, .done)::after {
		color: var(--color-wine);
	}
	.path button {
		position: relative;
		z-index: 0;
		display: grid;
		place-items: center;
		width: 100%;
		height: 44px;
		padding: 0;
		border-radius: 0;
		background: none;
		opacity: 0.5;
		transition:
			opacity var(--motion-base),
			color var(--motion-base);
	}
	.path .done button {
		opacity: 1;
	}
	/* L'étape lue : la miniature passe en blanc sur un pavé bordeaux, penché comme le logo. */
	.path button::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0 6px;
		border-radius: 9px;
		background: var(--color-wine);
		transform: skewX(-10deg) scale(0.6);
		opacity: 0;
		transition:
			opacity var(--motion-base),
			transform var(--motion-base) var(--motion-spring);
	}
	.path [aria-current] {
		--solid-ink: var(--color-terracotta);
		color: #fff;
		opacity: 1;
	}
	.path [aria-current]::before {
		transform: skewX(-10deg);
		opacity: 1;
	}
	.scene {
		min-height: 0;
		margin: calc(var(--text) - 4px - var(--air)) calc(-1 * var(--gutter)) 0;
	}
	.steps {
		margin-top: calc(-1 * var(--screen));
	}
	.steps > li {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: var(--screen);
		/* Le texte se tient au milieu, entre le parcours et le dessin, qui commence un peu sous le haut de la cave. */
		padding: calc(var(--head) + var(--air) + env(safe-area-inset-top)) var(--gutter) calc(var(--screen) - var(--head) - var(--text) - var(--air) * 1.9 - env(safe-area-inset-top));
		scroll-snap-align: start;
		/* Le texte d'une autre étape ne passe pas sous le parcours : il s'efface avant. */
		opacity: 0;
		transition: opacity var(--motion-base);
	}
	.steps > li::before,
	.steps > li::after {
		content: '';
		flex: 1;
	}
	.current {
		opacity: 1 !important;
	}
	.vessels {
		margin-top: 5px;
		font: italic 400 18px/1 var(--font-accent);
		color: #5e443b;
	}
	h3 {
		font: 400 clamp(30px, 8.900vw, 37px)/1 var(--font-display);
		letter-spacing: -0.04em;
		color: var(--color-wine);
	}
	li > p:not(.vessels) {
		margin-top: 8px;
		font-size: 17px;
		line-height: 1.34;
		text-wrap: pretty;
	}
	h3.long {
		font-size: 30px;
	}
	ul {
		display: grid;
		gap: 6px;
		margin-top: 9px;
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
		margin: 10px -6px 0;
	}
	.ways button {
		padding: 10px 13px 12px;
		font-size: 15px;
		line-height: 1.3;
		text-align: left;
		border-radius: 14px;
		background: rgb(139 104 88 / 0.13);
		transition:
			background var(--motion-base),
			color var(--motion-base);
	}
	.ways strong {
		margin-bottom: 3px;
	}
	@media (max-height: 790px) {
		.vessels {
			margin-top: 1px;
			font-size: 16px;
		}
		ul {
			gap: 3px;
			margin-top: 5px;
		}
		h3 {
			font-size: 28px;
		}
		h3.long {
			font-size: 23px;
		}
		li > p:not(.vessels) {
			margin-top: 6px;
			font-size: 16px;
		}
		.ways {
			margin-top: 9px;
		}
		.ways button {
			padding: 9px 12px 10px;
			font-size: 15px;
		}
		.ways strong {
			margin-bottom: 2px;
			font-size: 16px;
		}
	}
	.ways [aria-pressed='true'] {
		background: var(--color-wine);
		color: #fff;
	}
</style>
