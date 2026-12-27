<script lang="ts">
	import { appellationLevels } from '#lib/domain/library.ts';

	/** Trois niveaux emboîtés : plus on monte, plus l'aire se resserre. */
	let level = $state(0);
	/** La même teinte, de plus en plus dense à mesure que l'aire se resserre. */
	const colors = ['rgb(101 27 27 / 0.12)', 'rgb(101 27 27 / 0.34)', '#651B1B'];
</script>

<div class="areas" role="group" aria-label="Niveau d’appellation">
	{#each appellationLevels as { name }, index (name)}
		<button
			aria-pressed={index === level}
			style:background={colors[index]}
			style:color={index === 2 ? '#fff' : '#000'}
			style:--inset="{index * 25}%"
			onclick={() => (level = index)}
		>
			{name}
		</button>
	{/each}
</div>
<div class="text" aria-live="polite">
	<p>{appellationLevels[level].text}</p>
	<span>{appellationLevels[level].example}</span>
</div>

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
	.text {
		min-height: 104px;
		text-align: center;
	}
	span {
		color: var(--text-soft);
		font-weight: 600;
	}
	p {
		font: 400 27px/1.15 var(--font-display);
		letter-spacing: -0.02em;
		text-align: center;
		text-wrap: balance;
	}
</style>
