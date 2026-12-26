<script lang="ts">
	import { appellationLevels } from '#lib/domain/library.ts';

	/** Trois niveaux emboîtés : plus on monte, plus l'aire se resserre. */
	let level = $state(0);
	const colors = ['var(--color-terracotta)', 'var(--color-wine)', '#2a0709'];
</script>

<div class="areas" role="group" aria-label="Niveau d’appellation">
	{#each appellationLevels as { name }, index (name)}
		<button
			aria-pressed={index === level}
			style:background={colors[index]}
			style:color={index ? '#fff' : '#000'}
			style:--inset="{index * 25}%"
			onclick={() => (level = index)}
		>
			{name}
		</button>
	{/each}
</div>
<p aria-live="polite">{appellationLevels[level].text}</p>

<style>
	.areas {
		position: relative;
		width: min(100%, 390px);
		aspect-ratio: 1;
		margin-inline: auto;
	}
	button {
		position: absolute;
		left: 50%;
		bottom: 0;
		width: calc(100% - var(--inset) * 1.1);
		aspect-ratio: 1;
		display: grid;
		justify-items: center;
		align-content: start;
		padding-top: 21px;
		border-radius: 50%;
		font-weight: 700;
		transform: translateX(-50%);
		transform-origin: 50% 100%;
		transition: transform var(--motion-slow) var(--motion-spring);
	}
	[aria-pressed='true'] {
		text-decoration: underline 3px;
		text-underline-offset: 6px;
		transform: translateX(-50%) scale(1.045);
	}
	p {
		min-height: 90px;
		font: 400 27px/1.15 var(--font-display);
		letter-spacing: -0.02em;
		text-align: center;
		text-wrap: balance;
	}
</style>
