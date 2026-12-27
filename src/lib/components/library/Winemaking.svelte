<script lang="ts">
	import { flatMood, universes } from '#lib/design/universes.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { winemaking, type WineStyle } from '#lib/domain/library.ts';
	import type { Robe } from '#lib/domain/robe.ts';
	import WineGlass from '../WineGlass.svelte';
	import Steps from './Steps.svelte';

	/** Du raisin à la bouteille : le jus prend sa couleur dans le verre, étape après étape. */
	const styles: readonly { id: WineStyle; label: string }[] = [
		{ id: 'red', label: 'Rouge' },
		{ id: 'white', label: 'Blanc' },
		{ id: 'rose', label: 'Rosé' }
	];
	/** Le fond de la fiche, celui de la rubrique Apprendre. */
	const ground = flatMood(universes.learn);
	let styleIndex = $state(0);
	let index = $state(0);
	const recipe = $derived(winemaking[styles[styleIndex].id]);
	const step = $derived(recipe.steps[index]);
	const robe = $derived<Robe>({ hue: recipe.hue, intensity: step.intensity ?? 1, clarity: index < 3 ? 2 : 5, viscosity: 2 });
</script>

<Steps label="Couleur du vin" options={styles.map(({ label }) => label)} value={styleIndex} onchange={(next) => (styleIndex = next)} />
<div class="glass">
	<WineGlass
		{robe}
		mood={ground}
		framing={{ x: 0.5, y: 0.48, width: 220 }}
		fill={step.intensity ? 1 : 0}
	/>
</div>
<div class="story" aria-live="polite">
	{#key step.title}
		<div>
			<h2>{step.title}</h2>
			<p>{typeset(step.text)}</p>
		</div>
	{/key}
</div>
<ol aria-label="Étapes">
	{#each recipe.steps as { title }, position (title)}
		<li class={{ done: position <= index }}>
			<button aria-label="Étape {position + 1} : {title}" aria-current={position === index ? 'step' : undefined} onclick={() => (index = position)}>
				{position + 1}
			</button>
		</li>
	{/each}
</ol>
<button class="next" onclick={() => (index = (index + 1) % recipe.steps.length)}>
	{index === recipe.steps.length - 1 ? 'Revoir depuis la vendange' : 'Étape suivante'}
</button>

<style>
	.glass {
		position: relative;
		height: 360px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 30%, #000 72%, transparent);
	}
	.story {
		min-height: 214px;
	}
	.story > div {
		animation: slide var(--motion-slow) var(--motion-ease-out);
	}
	h2 {
		font-size: clamp(38px, 11.500vw, 54px);
		line-height: 0.95;
		letter-spacing: -0.04em;
	}
	p {
		margin-top: 12px;
		font-size: 18px;
		line-height: 1.45;
	}
	ol {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		gap: 3px;
	}
	ol button {
		width: 100%;
		min-height: 46px;
		background: var(--veil);
		font-weight: 800;
		clip-path: polygon(22% 0, 100% 0, 78% 100%, 0 100%);
		transition: background-color var(--motion-base), color var(--motion-base);
	}
	.done button {
		background: var(--accent);
		color: var(--on-accent);
	}
	[aria-current='step'] {
		text-decoration: underline 3px;
		text-underline-offset: 4px;
	}
	.next {
		justify-self: center;
		min-height: 54px;
		padding-inline: 30px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 800;
	}
	@keyframes slide {
		from {
			opacity: 0;
			transform: translateX(34px);
		}
	}
</style>
