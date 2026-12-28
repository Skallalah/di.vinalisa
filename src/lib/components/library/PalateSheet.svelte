<script lang="ts">
	import { finishFromLength, finishSeconds, maxIntensity, smoothPath } from '#lib/domain/finish.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import type { Scale } from '#lib/domain/robe.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import { tasteColor } from '#lib/state/taste-color.svelte.ts';
	import ColorSwitch from '../ColorSwitch.svelte';
	import PalateDiagram from '../PalateDiagram.svelte';
	import Band from './Band.svelte';

	/** La structure se lit sur la goutte : toucher une sensation donne sa définition et ses mots, du plus discret au plus marqué. */
	const meanings: Record<keyof Palate, string> = {
		body: 'La place que prend le vin en bouche.',
		tannins: 'Ils assèchent la langue et les gencives. Dans les rouges.',
		alcohol: 'Une sensation de chaleur.',
		acidity: 'Elle fait saliver.',
		sugar: 'La douceur sur la langue.'
	};
	const color = $derived(tasteColor.current);
	const axes = $derived(palateAxes(color));
	/** Un exemple par couleur, que l'on déforme : un rouge charpenté, un blanc vif. */
	const palates = $state<Record<WineColor, Palate>>({
		red: { body: 4, tannins: 4, alcohol: 3, sugar: 1, acidity: 3 },
		white: { body: 2, tannins: 1, alcohol: 3, sugar: 2, acidity: 5 }
	});
	const colorsHex: Record<WineColor, string> = { red: '#B4504F', white: '#E3C76A' };
	let picked = $state<keyof Palate>('body');
	/** Un blanc n'a pas de tanins : on revient au corps. */
	const axis = $derived(axes.find(({ key }) => key === picked) ?? axes[0]);
	const value = $derived(palates[color][axis.key]);
	const lengths = [
		{ name: 'Courte', text: 'moins de 4 secondes' },
		{ name: 'Moyenne', text: 'de 4 à 7 secondes' },
		{ name: 'Longue', text: '8 secondes et plus' }
	];
	const [width, height] = [320, 120];
	const curve = smoothPath(
		finishFromLength(4).map((intensity, index) => ({ x: (index / (finishSeconds.length - 1)) * width, y: height - (intensity / maxIntensity) * height }))
	);
</script>

<p class="intro">Garde le vin en bouche quelques secondes. Les arômes reviennent, et sa structure se sent.</p>
<ColorSwitch bind:color={tasteColor.current} of="wines" />
<Band title="Sa structure">
	<div class="profile"><PalateDiagram {color} palate={palates[color]} colorHex={colorsHex[color]} active={axis.key} onselect={(key) => (picked = key)} /></div>
	<div class="sensation">
		<h3>{axis.label}</h3>
		<p aria-live="polite">{meanings[axis.key]}</p>
		<label class="scale">
			<input
				type="range"
				min="1"
				max="5"
				{value}
				aria-label="{axis.label}, de {axis.lowLabel.toLowerCase()} à {axis.highLabel.toLowerCase()}"
				aria-valuetext="{value} sur 5"
				oninput={(event) => (palates[color][axis.key] = Number(event.currentTarget.value) as Scale)}
			/>
			<i aria-hidden="true">{#each { length: 5 }, index}<b class={{ on: index < value }}></b>{/each}</i>
		</label>
		<div class="ends" aria-hidden="true"><span><b>−</b> {axis.lowLabel}</span><span>{axis.highLabel} <b>+</b></span></div>
	</div>
</Band>
<Band title="Sa longueur" text="Le temps pendant lequel les arômes restent perceptibles après avoir avalé ou recraché.">
<figure>
	<svg viewBox="0 -6 {width} {height + 34}" role="img" aria-label="L’intensité baisse seconde après seconde">
		<path class="area" d="{curve}L{width} {height}L0 {height}z" />
		<path class="curve" d={curve} />
		{#each finishSeconds as second, index (second)}
			<text x={(index / (finishSeconds.length - 1)) * width} y={height + 22} text-anchor={index === 0 ? 'start' : index === finishSeconds.length - 1 ? 'end' : 'middle'}>{second}{index === finishSeconds.length - 1 ? ' s' : ''}</text>
		{/each}
	</svg>
	<figcaption>L’intensité, seconde après seconde</figcaption>
</figure>
<dl>{#each lengths as { name, text } (name)}<div><dt>{name}</dt><dd>{text}</dd></div>{/each}</dl>
</Band>

<style>
	.intro {
		font: 400 21px/1.36 var(--font-display);
	}
	.profile {
		position: relative;
		height: 384px;
		margin-inline: calc(6px - var(--gutter));
	}
	/* Toujours la même hauteur : passer d'une sensation à l'autre ne fait pas bouger la page. */
	.sensation {
		min-height: 172px;
	}
	h3 {
		font: 400 30px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.sensation p {
		margin-top: 5px;
		font-size: 17px;
		line-height: 1.36;
	}
	.scale {
		position: relative;
		display: block;
		height: 52px;
		margin-top: 8px;
	}
	/* Le curseur est invisible, les ronds le montrent : du plus discret au plus présent. */
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
		touch-action: pan-y;
	}
	.scale:has(:focus-visible) {
		outline: 3px solid currentColor;
	}
	i {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 100%;
	}
	i b {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.24);
		scale: 0.34;
		transition: background var(--motion-base);
	}
	i b:nth-child(2) {
		scale: 0.48;
	}
	i b:nth-child(3) {
		scale: 0.64;
	}
	i b:nth-child(4) {
		scale: 0.82;
	}
	i b:nth-child(5) {
		scale: 1;
	}
	i .on {
		background: #d9c474;
	}
	.ends {
		display: flex;
		justify-content: space-between;
		font: italic 400 20px/1.2 var(--font-accent);
	}
	.ends b {
		font: 700 20px/1 var(--font-ui);
	}
	figure svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.area {
		fill: rgb(255 255 255 / 0.16);
	}
	.curve {
		fill: none;
		stroke: #fff;
		stroke-width: 2.5;
	}
	text {
		fill: #fff;
		font: 700 13px var(--font-ui);
	}
	figcaption {
		margin-top: 4px;
		font: italic 400 17px/1.2 var(--font-accent);
		text-align: center;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-top: 6px;
	}
	dt {
		font: 400 25px/1.1 var(--font-display);
		letter-spacing: -0.025em;
	}
	dd {
		font-size: 14.5px;
		line-height: 1.25;
	}
</style>
