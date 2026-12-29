<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { link } from '#lib/paths.ts';

	/** Ce qui est en cours tient dans un rond, posé sur la page. On le touche, il dit quoi ; on touche le nom, on y retourne. */
	let { items }: { items: readonly { href: string; label: string; color: string }[] } = $props();
	const id = $props.id();
	let isOpen = $state(false);
	let root: HTMLElement;
	let toggle: HTMLButtonElement;

	afterNavigate(() => (isOpen = false));
	function closeOnEscape({ key }: KeyboardEvent) {
		if (key !== 'Escape' || !isOpen) return;
		isOpen = false;
		toggle.focus();
	}
</script>

<svelte:window onkeydown={closeOnEscape} onpointerdown={({ target }) => root.contains(target as Node) || (isOpen = false)} />

<div class={{ resume: true, open: isOpen }} bind:this={root}>
	<ul {id}>
		{#each items as { href, label, color } (href)}
			<li><a href={link(href)}><i style:background={color}></i>{label}</a></li>
		{/each}
	</ul>
	<button bind:this={toggle} aria-label="À reprendre" aria-expanded={isOpen} aria-controls={id} onclick={() => (isOpen = !isOpen)}>
		<svg viewBox="0 0 24 24" width="24" aria-hidden="true"><circle cx="5" cy="12" r="2.200" /><circle cx="12" cy="12" r="2.200" /><circle cx="19" cy="12" r="2.200" /></svg>
	</button>
</div>

<style>
	.resume {
		position: fixed;
		right: max(14px, (100vw - var(--page-width)) / 2 + 14px);
		bottom: calc(var(--tab-bar-height) + 12px);
		z-index: 9;
		display: flex;
		align-items: flex-end;
		gap: 8px;
		color: #fff;
		pointer-events: none;
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	button,
	a {
		background: var(--color-ink);
		box-shadow:
			0 0 0 1.5px rgb(255 255 255 / 0.4),
			0 6px 16px rgb(0 0 0 / 0.28);
		pointer-events: auto;
	}
	button {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	button:active {
		scale: 0.9;
	}
	svg {
		fill: currentColor;
	}
	ul {
		display: grid;
		justify-items: end;
		gap: 8px;
		visibility: hidden;
		opacity: 0;
		transform: translateX(30px) scale(0.85);
		transform-origin: right bottom;
		transition:
			opacity var(--motion-base),
			visibility var(--motion-base),
			transform var(--motion-base) var(--motion-spring);
	}
	.open ul {
		visibility: visible;
		opacity: 1;
		transform: none;
	}
	a {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 48px;
		padding: 8px 20px 8px 10px;
		border-radius: 999px;
		font-size: 15px;
		font-weight: 700;
		white-space: nowrap;
	}
	i {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.35);
	}
	/* Fermé, les noms ne prennent pas le doigt. */
	.resume:not(.open) a {
		pointer-events: none;
	}
	@keyframes arrive {
		from {
			transform: translateY(80px);
			opacity: 0;
		}
	}
</style>
