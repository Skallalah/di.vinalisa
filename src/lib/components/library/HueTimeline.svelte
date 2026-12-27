<script lang="ts">
	import { flatMood, universes } from '#lib/design/universes.ts';
	import { hueNotes } from '#lib/domain/library.ts';
	import { robeHues } from '#lib/domain/robe.ts';
	import type { WineColor } from '#lib/domain/wine.ts';
	import WineGlass from '../WineGlass.svelte';

	/** Le temps passe sous le doigt et la robe change dans le verre. */
	let { color }: { color: WineColor } = $props();

	const hues = $derived(robeHues[color]);
	let step = $state(0);
	const hue = $derived(hues[step]);
	const note = $derived(hueNotes[hue.id]);
	const track = $derived(hues.map(({ colorHex }) => colorHex).join(', '));
</script>

<div class="glass">
	<WineGlass
		robe={{ hue: hue.id, intensity: 4, clarity: 5, viscosity: 3 }}
		mood={flatMood(universes.taste)}
		framing={{ x: 0.5, y: 0.48, width: 236 }}
	/>
</div>
<div class="story" aria-live="polite">
	{#key hue.id}
		<div>
			<h2>{hue.label}</h2>
			<p>{note.age}</p>
			<ul>{#each note.examples as example (example)}<li>{example}</li>{/each}</ul>
		</div>
	{/key}
</div>
<label>
	<span class="visually-hidden">Évolution de la robe</span>
	<input
		type="range"
		min="0"
		max={hues.length - 1}
		bind:value={step}
		aria-valuetext="{hue.label}, {note.age}"
		style:--track="linear-gradient(90deg, {track})"
		style:--thumb={hue.colorHex}
	/>
	<span class="ends" aria-hidden="true"><span>Jeune</span><span>Évolué</span></span>
</label>

<style>
	.glass {
		position: relative;
		height: 400px;
		margin-inline: calc(-1 * var(--gutter));
		overflow: hidden;
		mask-image: linear-gradient(transparent, #000 30%, #000 72%, transparent);
	}
	.story {
		min-height: 214px;
		text-align: center;
	}
	.story > div {
		animation: settle var(--motion-slow) var(--motion-ease-out);
	}
	h2 {
		font-size: clamp(44px, 13vw, 60px);
		line-height: 0.9;
		letter-spacing: -0.045em;
	}
	p {
		margin-top: 8px;
		font: italic 400 24px/1.15 var(--font-accent);
	}
	.story ul {
		margin-top: 10px;
		font-weight: 600;
	}
	input {
		width: 100%;
		height: 48px;
		appearance: none;
		background: none;
		cursor: grab;
	}
	input::-webkit-slider-runnable-track {
		height: 18px;
		border-radius: 999px;
		background: var(--track);
	}
	input::-moz-range-track {
		height: 18px;
		border-radius: 999px;
		background: var(--track);
	}
	input::-webkit-slider-thumb {
		width: 44px;
		height: 44px;
		margin-top: -13px;
		appearance: none;
		border: 5px solid #fff;
		border-radius: 50%;
		background: var(--thumb);
		box-shadow: 0 5px 16px rgb(60 20 14 / 0.36);
	}
	input::-moz-range-thumb {
		width: 34px;
		height: 34px;
		border: 5px solid #fff;
		border-radius: 50%;
		background: var(--thumb);
		box-shadow: 0 5px 16px rgb(60 20 14 / 0.36);
	}
	.ends {
		display: flex;
		justify-content: space-between;
		font-weight: 700;
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
</style>
