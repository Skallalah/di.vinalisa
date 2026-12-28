<script lang="ts" module>
	/** On retrouve la couleur choisie en revenant sur la fiche. */
	let lastStyle: WineStyle = 'red';
</script>

<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import { winemaking, type WineStyle } from '#lib/domain/library.ts';
	import { wineStyles } from '#lib/design/wine-styles.ts';
	import Drawing from '../Drawing.svelte';
	import Infographic from './Infographic.svelte';

	/**
	 * L'infographie de la vinification, devenue un trajet : le vin descend avec le doigt,
	 * remplit chaque étape au passage, et bulle là où il fermente.
	 * Tout le texte est lisible dès l'arrivée : seule la couleur suit le défilement.
	 */
	const styles: readonly { id: WineStyle; title: string; flow: string }[] = [
		{ id: 'red', title: 'des vins rouges', flow: '#651B1B' },
		// Le blanc et le rosé des ronds se perdraient en trait fin sur le beige : ici, la couleur des flèches de l'infographie.
		{ id: 'white', title: 'des vins blancs', flow: '#C5AE4F' },
		{ id: 'rose', title: 'des vins rosés', flow: '#BC6B65' }
	];
	let style = $state(lastStyle);
	const { title, flow } = $derived(styles.find(({ id }) => id === style)!);
	const { steps } = $derived(winemaking[style]);

	let path: HTMLOListElement;
	/** Jusqu'où le vin est descendu, en pixels depuis le haut du trajet. */
	let depth = $state(0);
	/** Le centre de chaque rond, à la même échelle. */
	let marks = $state<number[]>([]);

	function choose(next: WineStyle) {
		style = lastStyle = next;
	}
	function follow() {
		const { top, height } = path.getBoundingClientRect();
		const isAtEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 8;
		depth = isAtEnd ? height : Math.min(height, Math.max(0, innerHeight * 0.72 - top));
	}
	function measure() {
		const { top } = path.getBoundingClientRect();
		marks = [...path.querySelectorAll('.vessel')].map((vessel) => {
			const box = vessel.getBoundingClientRect();
			return box.top + box.height / 2 - top;
		});
		follow();
	}
	$effect(() => {
		// Les étapes changent avec la couleur, et leur hauteur avec les polices ou la largeur de l'écran.
		void steps;
		const observer = new ResizeObserver(measure);
		observer.observe(path);
		measure();
		return () => observer.disconnect();
	});
</script>

<svelte:window onscroll={follow} />

<Infographic title="La vinification" sub={title}>
	<fieldset>
		<legend class="visually-hidden">Couleur du vin</legend>
		{#each styles as { id } (id)}
			<label>
				<input class="visually-hidden" type="radio" name="vinification" checked={style === id} onchange={() => choose(id)} />
				<i style:background={wineStyles[id].color}></i>{wineStyles[id].name}
			</label>
		{/each}
	</fieldset>
	<ol aria-label="Étapes" bind:this={path} style:--flow={flow} style:--fill={wineStyles[style].color} style:--on-fill={style === 'red' ? '#fff' : '#2b2320'} style:--depth="{depth}px">
		{#each steps as { title, drawings, text, vessels, stages, choices }, index (`${style}/${title}`)}
			<li class={['step', { brief: !text && !stages && !choices, reached: depth >= (marks[index] ?? Infinity), fermenting: stages }]}>
				<span class="vessel">
					{#if stages}<span class="bubbles" aria-hidden="true">{#each { length: 5 }, bubble (bubble)}<i></i>{/each}</span>{/if}
					{#if choices}
						<em>ou</em>
					{:else}
						{#each drawings as name (name)}<Drawing {name} size={drawings.length > 1 ? 38 : 66} />{/each}
					{/if}
				</span>
				<div class="words">
					<h3>{title}</h3>
					{#if vessels}<p class="vessels">{vessels}</p>{/if}
					{#if text}<p>{typeset(text)}</p>{/if}
					{#if stages}
						<ul>
							{#each stages as { name, formula } (name)}<li><strong>{name}</strong>{#if formula}<span>{formula}</span>{/if}</li>{/each}
						</ul>
					{/if}
					{#if choices}
						<ul class="choices">
							{#each choices as choice (choice.title)}
								<li><Drawing name={choice.drawing} size={52} /><div><strong>{choice.title}</strong><span>{typeset(choice.text)}</span><em>{choice.result}</em></div></li>
							{/each}
						</ul>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</Infographic>

<style>
	fieldset {
		display: flex;
		justify-content: center;
		gap: 26px;
		margin: 26px 0 0;
		padding: 0;
		border: 0;
	}
	label {
		display: grid;
		justify-items: center;
		gap: 10px;
		min-width: 72px;
		font-weight: 700;
		cursor: pointer;
	}
	label i {
		width: 62px;
		height: 62px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(60 20 15 / 0.35);
		outline: 2px solid transparent;
		outline-offset: 5px;
		transition:
			outline-color var(--motion-base),
			scale var(--motion-base) var(--motion-spring);
	}
	label:has(:checked) i {
		outline-color: var(--color-ink);
		scale: 1.08;
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--color-terracotta);
		outline-offset: 6px;
	}
	/* Le conduit : vide sur toute la hauteur, plein jusqu'où le vin est descendu. */
	ol {
		--vessel: 92px;
		position: relative;
		margin-top: 40px;
	}
	ol::before,
	ol::after {
		content: '';
		position: absolute;
		top: 40px;
		left: calc(var(--vessel) / 2 - 3px);
		width: 6px;
		border-radius: 3px;
	}
	ol::before {
		bottom: 60px;
		background: rgb(139 104 88 / 0.2);
	}
	ol::after {
		height: calc(100% - 100px);
		background: var(--flow);
		clip-path: inset(0 0 calc(100% - var(--depth) + 40px) 0 round 3px);
	}
	.step {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: var(--vessel) 1fr;
		gap: 20px;
		padding-bottom: 58px;
	}
	.brief {
		align-items: center;
	}
	.step:last-child {
		padding-bottom: 0;
	}
	/* La flèche de l'infographie, à la couleur du vin, entre deux étapes. */
	.step:not(:last-child)::after {
		content: '';
		position: absolute;
		bottom: 18px;
		left: calc(var(--vessel) / 2 - 17px);
		width: 34px;
		height: 17px;
		background: #d2c5bb;
		clip-path: polygon(0 0, 100% 0, 50% 100%);
		transition: background var(--motion-base);
	}
	.reached:not(:last-child)::after {
		background: var(--flow);
	}
	.vessel {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--vessel);
		height: var(--vessel);
		border-radius: 50%;
		overflow: hidden;
		isolation: isolate;
		background: #f8f4ef;
		color: #2b2320;
		box-shadow: 0 0 0 1.500px #cdbfb4;
		transition:
			color var(--motion-slow),
			box-shadow var(--motion-slow);
	}
	/* Le vin monte dans le rond. */
	.vessel::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--fill);
		translate: 0 101%;
		transition: translate 900ms var(--motion-ease-out);
	}
	.reached .vessel {
		color: var(--on-fill);
		box-shadow: 0 0 0 1.500px var(--flow);
	}
	.reached .vessel::before {
		translate: 0;
	}
	.vessel em {
		font: italic 400 34px/1 var(--font-accent);
	}
	/* Le gaz carbonique de la fermentation. */
	.bubbles {
		position: absolute;
		inset: 0;
		z-index: -1;
		visibility: hidden;
	}
	.reached .bubbles {
		visibility: visible;
	}
	.bubbles i {
		position: absolute;
		bottom: -10px;
		left: calc(16% + var(--at) * 16%);
		width: calc(4px + var(--size) * 1.500px);
		aspect-ratio: 1;
		border: 1px solid var(--on-fill);
		border-radius: 50%;
		opacity: 0;
	}
	.reached .bubbles i {
		animation: rise 3.4s calc(var(--at) * -1.300s) linear infinite;
	}
	.bubbles i:nth-child(1) { --at: 0; --size: 1; }
	.bubbles i:nth-child(2) { --at: 3; --size: 3; }
	.bubbles i:nth-child(3) { --at: 1; --size: 2; }
	.bubbles i:nth-child(4) { --at: 4; --size: 1; }
	.bubbles i:nth-child(5) { --at: 2; --size: 2; }
	@keyframes rise {
		20% {
			opacity: 0.6;
		}
		80% {
			opacity: 0.45;
		}
		to {
			opacity: 0;
			translate: 0 -100px;
		}
	}
	.words {
		min-width: 0;
		padding-top: 10px;
	}
	.brief .words {
		padding-top: 0;
	}
	h3 {
		font: 400 29px/1.02 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-wine);
	}
	p {
		margin-top: 8px;
		font-size: 17px;
		line-height: 1.4;
		text-wrap: pretty;
	}
	.vessels {
		margin-top: 4px;
		font: italic 400 18px/1.25 var(--font-accent);
		color: #5e443b;
	}
	ul {
		display: grid;
		gap: 12px;
		margin-top: 14px;
	}
	strong {
		display: block;
		font-size: 17px;
		font-weight: 700;
		line-height: 1.25;
	}
	ul span {
		display: block;
		margin-top: 2px;
		font-size: 16px;
		line-height: 1.35;
	}
	.choices {
		gap: 20px;
	}
	.choices li {
		display: grid;
		grid-template-columns: 52px 1fr;
		gap: 14px;
	}
	.choices em {
		display: block;
		margin-top: 4px;
		font: italic 400 18px/1.25 var(--font-accent);
		color: var(--color-wine);
	}
	@media (prefers-reduced-motion: reduce) {
		.bubbles {
			display: none;
		}
	}
</style>
