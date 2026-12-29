<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { link } from '#lib/paths.ts';

	/** Ce qui est en cours tient dans un rond, posé sur la page. On le touche, il dit quoi ; on touche le nom, on y retourne. */
	let { items }: { items: readonly { href: string; label: string }[] } = $props();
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
		{#each items as { href, label } (href)}
			<li><a href={link(href)}>{label}</a></li>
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
		color: #fff;
		pointer-events: none;
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	/* Le bordeaux du « + » : c'est la même histoire, noter un vin. Ouvert, le rond s'étire et le texte se lit à côté des points. */
	.resume::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0 0 0 calc(100% - 48px);
		border-radius: 24px;
		background:
			radial-gradient(70% 70% at 80% 15%, #7f2828, transparent),
			radial-gradient(60% 60% at 15% 90%, #4b1010, transparent), var(--color-wine);
		box-shadow:
			0 0 0 1.5px rgb(255 255 255 / 0.5),
			0 6px 16px rgb(0 0 0 / 0.28);
		transition: inset var(--motion-base) var(--motion-ease-out);
	}
	.open::before {
		inset: 0;
	}
	button {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		pointer-events: auto;
	}
	svg {
		fill: currentColor;
	}
	ul {
		visibility: hidden;
		opacity: 0;
		transition:
			opacity var(--motion-fast),
			visibility var(--motion-fast);
	}
	.open ul {
		visibility: visible;
		opacity: 1;
		transition-duration: var(--motion-base);
	}
	a {
		display: flex;
		align-items: center;
		min-height: 48px;
		padding-left: 22px;
		font-size: 16px;
		font-weight: 700;
		white-space: nowrap;
	}
	.open a {
		pointer-events: auto;
	}
	@keyframes arrive {
		from {
			transform: translateY(80px);
			opacity: 0;
		}
	}
</style>
