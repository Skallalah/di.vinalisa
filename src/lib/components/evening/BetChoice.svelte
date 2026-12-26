<script lang="ts">
	/** Un pari parmi quatre réponses. Toucher de nouveau la réponse la retire. */
	let {
		label,
		points,
		options,
		value,
		onchange
	}: { label: string; points: number; options: readonly string[]; value: string; onchange: (value: string) => void } = $props();
</script>

<div role="group" aria-label={label}>
	<p><strong>{label}</strong> <span>{points} points</span></p>
	<div class="options">
		{#each options as option (option)}
			<button aria-pressed={option === value} onclick={() => onchange(option === value ? '' : option)}>{option}</button>
		{/each}
	</div>
</div>

<style>
	p {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 8px;
	}
	p strong {
		font: 400 25px/1 var(--font-display);
	}
	p span {
		font: italic 400 17px/1 var(--font-accent);
		opacity: 0.8;
	}
	.options {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 9px 14px;
		padding-inline: 7px;
	}
	button {
		position: relative;
		z-index: 0;
		min-height: 52px;
		font: 400 21px/1.05 var(--font-display);
		letter-spacing: -0.02em;
		transition:
			color var(--motion-fast),
			scale var(--motion-base) var(--motion-spring);
	}
	/* Des plaques inclinées, comme les bandeaux de la charte. */
	button::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		transform: skewX(-8deg);
		border-radius: 8px;
		background: rgb(255 255 255 / 0.1);
		transition: background var(--motion-base);
	}
	button[aria-pressed='true'] {
		color: var(--color-wine);
		scale: 1.04;
	}
	button[aria-pressed='true']::before {
		background: #fff;
	}
</style>
