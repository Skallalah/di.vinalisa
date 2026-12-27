<script lang="ts">
	/** Un rang de choix soulignés d'un trait oblique, comme dans la dégustation. */
	let {
		label,
		options,
		value,
		onchange
	}: { label: string; options: readonly string[]; value: number; onchange: (index: number) => void } = $props();
</script>

<div role="group" aria-label={label}>
	{#each options as option, index (option)}
		<button aria-pressed={index === value} onclick={() => onchange(index)}>{option}</button>
	{/each}
</div>

<style>
	div {
		display: flex;
		justify-content: safe center;
		margin-inline: calc(-1 * var(--gutter));
		padding-inline: 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	button {
		position: relative;
		flex: none;
		min-height: 48px;
		padding-inline: 12px;
		font-weight: 600;
	}
	button::after {
		content: '';
		position: absolute;
		inset: auto 12px 6px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	[aria-pressed='true'] {
		font-weight: 800;
	}
	[aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
</style>
