<script lang="ts" module>
	/** Les parties ouvertes le restent en revenant d'une fiche. */
	const opened = new Set<string>();
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { untrack } from 'svelte';

	/** Une partie d'une rubrique : son grand titre se touche, et s'ouvre sur ses fiches. */
	let { title, children }: { title: string; children: Snippet } = $props();
	const id = $props.id();
	let isOpen = $state(untrack(() => opened.has(title)));

	function toggle() {
		isOpen = !isOpen;
		if (isOpen) opened.add(title);
		else opened.delete(title);
	}
</script>

<section class={{ open: isOpen }}>
	<h2><button aria-expanded={isOpen} aria-controls={id} onclick={toggle}>{title}<i aria-hidden="true"></i></button></h2>
	<div class="room" {id} inert={!isOpen}><div>{@render children()}</div></div>
</section>

<style>
	section {
		border-top: 1px solid var(--rule);
	}
	button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18px;
		width: 100%;
		min-height: 108px;
		padding: 20px var(--gutter) 22px;
		font: 400 clamp(33px, 9.600vw, 42px)/0.98 var(--font-display);
		letter-spacing: -0.04em;
		text-align: left;
		color: var(--title);
	}
	/* Un plus, qui devient un moins. */
	i {
		position: relative;
		flex: none;
		width: 22px;
		height: 22px;
	}
	i::before,
	i::after {
		content: '';
		position: absolute;
		inset: 10px 0;
		background: currentColor;
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	i::after {
		rotate: 90deg;
	}
	.open i::after {
		rotate: 0deg;
	}
	.room {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows var(--motion-base) var(--motion-ease-out);
	}
	.open .room {
		grid-template-rows: 1fr;
	}
	.room > div {
		min-height: 0;
		overflow: hidden;
		visibility: hidden;
		transition: visibility var(--motion-base);
	}
	.open .room > div {
		visibility: visible;
	}
	.room > div > :global(ul) {
		padding-bottom: 22px;
	}
</style>
