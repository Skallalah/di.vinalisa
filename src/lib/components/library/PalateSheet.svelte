<script lang="ts">
	import { finishFromLength, finishSeconds, maxIntensity, smoothPath } from '#lib/domain/finish.ts';
	import { palateAxes, type Palate } from '#lib/domain/palate.ts';
	import PalateDiagram from '../PalateDiagram.svelte';

	/** La structure, la longueur, et le profil qu'elles dessinent ensemble. */
	const meanings: Record<keyof Palate, string> = {
		body: 'La place que prend le vin en bouche.',
		tannins: 'Ils assèchent la langue et les gencives. Dans les rouges.',
		alcohol: 'Une sensation de chaleur.',
		acidity: 'Elle fait saliver.',
		sugar: 'La douceur sur la langue.'
	};
	const axes = palateAxes('red');
	const lengths = [
		{ name: 'Courte', text: 'moins de 4 secondes' },
		{ name: 'Moyenne', text: 'de 4 à 7 secondes' },
		{ name: 'Longue', text: '8 secondes et plus' }
	];
	const [width, height] = [320, 120];
	const curve = smoothPath(
		finishFromLength(4).map((intensity, index) => ({ x: (index / (finishSeconds.length - 1)) * width, y: height - (intensity / maxIntensity) * height }))
	);
	/** Un exemple de profil : un rouge charpenté. */
	const example: Palate = { body: 4, tannins: 4, alcohol: 3, sugar: 1, acidity: 3 };
</script>

<p class="intro">Garde le vin en bouche quelques secondes. Les arômes reviennent, et sa structure se sent.</p>
<h2>Sa structure</h2>
<ul class="axes">
	{#each axes as { key, label, lowLabel, highLabel } (key)}
		<li>
			<h3>{label}</h3>
			<p>{meanings[key]}</p>
			<span>{lowLabel}</span><i aria-hidden="true">{#each { length: 5 }}<b></b>{/each}</i><span>{highLabel}</span>
		</li>
	{/each}
</ul>
<h2>Sa longueur</h2>
<p>Le temps pendant lequel les arômes restent perceptibles après avoir avalé ou recraché.</p>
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
<h2>Son profil</h2>
<p>Ensemble, ces sensations dessinent le profil du vin. Ici, un exemple de rouge corsé et tannique.</p>
<div class="profile"><PalateDiagram color="red" palate={example} colorHex="#B4504F" /></div>

<style>
	.intro {
		font: 400 21px/1.36 var(--font-display);
	}
	h2 {
		margin: 18px calc(-1 * var(--gutter)) 0;
		padding: 9px var(--gutter) 11px;
		background: #a87f7e;
		font: italic 800 23px/1 var(--font-ui);
		letter-spacing: -0.015em;
		color: #fff;
	}
	p {
		line-height: 1.4;
	}
	.axes li {
		display: grid;
		grid-template-columns: 74px 1fr 74px;
		align-items: center;
		padding-block: 14px;
	}
	.axes li + li {
		border-top: 1px solid var(--rule);
	}
	.axes :is(h3, p) {
		grid-column: 1 / -1;
	}
	h3 {
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.axes p {
		margin-block: 3px 10px;
	}
	.axes span {
		font: italic 400 17px/1 var(--font-accent);
	}
	.axes span:last-child {
		text-align: right;
	}
	i {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 18px;
		padding-inline: 8px;
	}
	/* Du plus discret au plus présent. */
	i b {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #b5a55a;
	}
	i b:nth-child(2) {
		scale: 1.25;
	}
	i b:nth-child(3) {
		scale: 1.5;
	}
	i b:nth-child(4) {
		scale: 1.8;
	}
	i b:nth-child(5) {
		scale: 2.1;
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
	.profile {
		position: relative;
		height: 340px;
	}
</style>
