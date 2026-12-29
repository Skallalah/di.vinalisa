<script lang="ts">
	import { hueNotes, robeCriteria } from '#lib/domain/library.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { robeHues, type Robe, type RobeHue } from '#lib/domain/robe.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { tasteColor } from '#lib/state/taste-color.svelte.ts';
	import ColorSwitch from '../ColorSwitch.svelte';
	import HuePicker from '../HuePicker.svelte';
	import WineGlass from '../WineGlass.svelte';
	import Band from './Band.svelte';

	/**
	 * « La robe », d'après les trois infographies. Le verre montre ce que le texte dit : on change sa couleur,
	 * on le trouble, on le fait tourner pour voir ses larmes.
	 */
	const table = '#ede1d8';
	const [colorCriterion, clarityCriterion, legsCriterion] = robeCriteria;

	const hues = $state<Record<WineColor, RobeHue>>({ red: 'grenat', white: 'jaune-or' });
	const color = $derived(tasteColor.current);
	const hue = $derived(robeHues[color].find(({ id }) => id === hues[color])!);
	const robe = $derived<Robe>({ hue: hue.id, intensity: 4, clarity: 5, viscosity: 1 });

	let clarityCase = $state(0);
	let legsCase = $state(0);
	let legsGlass = $state<WineGlass>();

	/** Le verre tourne une fois en arrivant à l'écran : sans cela, on lirait « larmes » devant une paroi sèche. */
	function swirlOnce(stage: HTMLElement) {
		const observer = new IntersectionObserver(([{ isIntersecting }]) => {
			if (!isIntersecting) return;
			legsGlass?.swirl();
			observer.disconnect();
		}, { threshold: 0.7 });
		observer.observe(stage);
		return () => observer.disconnect();
	}
	function showLegs(index: number) {
		legsCase = index;
		// Les larmes ne se voient que sur une paroi mouillée.
		legsGlass?.swirl();
	}
</script>

<ColorSwitch bind:color={tasteColor.current} of="wines" />

<Band title={colorCriterion.title} text={typeset(colorCriterion.text)}>
	<div class="stage" style:--solid={table}>
		<div class="big"><WineGlass {robe} ground={table} framing={{ x: 0.5, y: 0.5, width: 208 }} /></div>
		<HuePicker {color} value={hue.id} onchange={(id) => (hues[color] = id)} />
		<p class="ends"><span>Vin jeune</span><span>Vieux vin</span></p>
		<div class="note" aria-live="polite">
			<h3>{hue.label}, <em>{hueNotes[hue.id].age}</em></h3>
			<ul>{#each hueNotes[hue.id].examples as example (example)}<li>{typeset(example)}</li>{/each}</ul>
		</div>
	</div>
	<dl>{#each colorCriterion.cases as { label, text } (label)}<div><dt>{label}</dt><dd>{typeset(text)}</dd></div>{/each}</dl>
</Band>

<Band title={clarityCriterion.title} text={typeset(clarityCriterion.text)}>
	<div class="stage side" style:--solid={table}>
		<div class="small"><WineGlass robe={{ ...robe, intensity: 3, clarity: clarityCase ? 1 : 5 }} ground={table} framing={{ x: 0.5, y: 0.52, width: 142 }} /></div>
		{@render choices(clarityCriterion, clarityCase, (index) => (clarityCase = index))}
	</div>
</Band>

<Band title={legsCriterion.title} text={typeset(legsCriterion.text)}>
	<div class="stage side" style:--solid={table}>
		<div class="small" {@attach swirlOnce}><WineGlass bind:this={legsGlass} robe={{ ...robe, viscosity: legsCase ? 2 : 5 }} ground={table} framing={{ x: 0.5, y: 0.52, width: 142 }} /></div>
		{@render choices(legsCriterion, legsCase, showLegs)}
	</div>
</Band>

{#snippet choices({ title, cases }: (typeof robeCriteria)[number], chosen: number, choose: (index: number) => void)}
	<div class="choices" role="group" aria-label={title}>
		{#each cases as { label, text }, index (label)}
			<button aria-pressed={chosen === index} onclick={() => choose(index)}><strong>{label}</strong>{typeset(text)}</button>
		{/each}
	</div>
{/snippet}

<style>
	/* Une table claire : sur du bordeaux, on jugerait mal la couleur d'un vin. */
	.stage {
		--rule: rgb(101 27 27 / 0.25);
		margin-inline: calc(-1 * var(--gutter));
		padding: 34px var(--gutter) 40px;
		background: var(--solid);
		color: var(--color-ink);
		clip-path: polygon(0 18px, 100% 0, 100% calc(100% - 18px), 0 100%);
	}
	.stage :global(:focus-visible) {
		outline-color: var(--color-terracotta);
	}
	.big {
		position: relative;
		height: 316px;
		margin-inline: calc(-1 * var(--gutter));
	}
	/* La jambe du verre s'efface vers les teintes. */
	:is(.big, .small)::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 60px;
		background: linear-gradient(transparent, var(--solid));
		pointer-events: none;
	}
	.small {
		position: relative;
		height: 232px;
	}
	.ends {
		display: flex;
		justify-content: space-between;
		margin-top: 6px;
		font: italic 400 17px/1.2 var(--font-accent);
	}
	/* La plus longue liste d'exemples tient : changer de teinte ne fait pas bouger la page. */
	.note {
		min-height: 138px;
		margin-top: 20px;
	}
	h3 {
		font: 400 30px/1.05 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-wine);
	}
	h3 em {
		font: italic 400 0.8em/1 var(--font-accent);
	}
	ul {
		margin-top: 8px;
		line-height: 1.4;
	}
	dl {
		display: grid;
		gap: 14px;
	}
	dt {
		font-weight: 800;
	}
	dd {
		line-height: 1.36;
	}
	.side {
		display: grid;
		grid-template-columns: 158px 1fr;
		align-items: center;
		gap: 8px;
		padding-inline: 6px 16px;
	}
	.choices {
		display: grid;
		gap: 10px;
	}
	button {
		padding: 12px 14px 14px;
		border-radius: 14px;
		line-height: 1.3;
		text-align: left;
		transition:
			background var(--motion-base),
			color var(--motion-base);
	}
	strong {
		display: block;
		margin-bottom: 2px;
		font: 400 23px/1.1 var(--font-display);
		letter-spacing: -0.025em;
	}
	[aria-pressed='true'] {
		background: var(--color-wine);
		color: #fff;
	}
</style>
