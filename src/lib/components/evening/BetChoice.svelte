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
		gap: 10px;
		margin-bottom: 12px;
		padding-top: 12px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
	}
	p strong {
		font: italic 800 24px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	p span {
		font: italic 400 18px/1 var(--font-accent);
		color: var(--grey-text);
	}
	.options {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}
	button {
		position: relative;
		isolation: isolate;
		min-width: 0;
		min-height: 60px;
		padding: 6px 12px;
		font: 400 clamp(18px, 5.2vw, 21px)/1.05 var(--font-display);
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	button::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--grey-2);
		clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
		transition: background-color var(--motion-base);
	}
	button:active {
		scale: 0.96;
	}
	button[aria-pressed='true']::before {
		background: var(--color-wine);
	}
	/* La coche, dessinée : elle n'entre pas dans le nom du bouton. */
	button[aria-pressed='true']::after {
		content: '';
		position: absolute;
		top: 8px;
		right: 18px;
		width: 13px;
		height: 7px;
		border: solid #fff;
		border-width: 0 0 2.5px 2.5px;
		rotate: -45deg;
	}
	button:focus-visible {
		outline-color: #fff;
	}
</style>
