<script lang="ts" generics="Id extends string | number">
	import type { Snippet } from 'svelte';

	/** Choisir par l'image : les dessins côte à côte, un trait incliné sous celui qu'on regarde. */
	let {
		value = $bindable(),
		label,
		options,
		icon
	}: { value: Id; label: string; options: readonly { id: Id; name: string }[]; icon: Snippet<[Id]> } = $props();
</script>

<div role="group" aria-label={label} class={{ many: options.length > 2 }}>
	{#each options as { id, name } (id)}
		<button aria-pressed={value === id} aria-label={name} onclick={() => (value = id)}>{@render icon(id)}</button>
	{/each}
</div>

<style>
	div {
		display: flex;
		justify-content: center;
		gap: 30px;
	}
	.many {
		gap: 10px;
	}
	button {
		position: relative;
		display: grid;
		place-items: center;
		width: 70px;
		height: 80px;
		padding: 0 5px 14px;
		opacity: 0.55;
		transition:
			opacity var(--motion-base),
			scale var(--motion-base) var(--motion-spring);
	}
	button:active {
		scale: 0.92;
	}
	[aria-pressed='true'] {
		opacity: 1;
	}
	button::after {
		content: '';
		position: absolute;
		inset: auto 12px 2px;
		height: 3px;
		background: currentColor;
		transform: scaleX(0) skewX(-24deg);
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	[aria-pressed='true']::after {
		transform: skewX(-24deg);
	}
</style>
