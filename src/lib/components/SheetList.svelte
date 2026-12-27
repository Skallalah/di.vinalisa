<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import Icon from './Icon.svelte';
	import { link } from '#lib/paths.ts';

	/** Un sommaire : un titre, une phrase, une flèche par ligne. */
	let { links }: { links: readonly { href: string; title: string; lead: string }[] } = $props();
</script>

<ul>
	{#each links as { href, title, lead }, index (href)}
		<li style:--order={index}><a href={link(href)}><strong>{title}</strong><span>{typeset(lead)}</span><Icon name="next" size={22} /></a></li>
	{/each}
</ul>

<style>
	ul {
		padding-inline: var(--gutter);
	}
	li {
		border-top: 1px solid var(--rule);
		animation: arrive var(--motion-slow) calc(var(--order) * 55ms) var(--motion-ease-out) backwards;
	}
	a {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 3px 16px;
		padding-block: 20px 22px;
		transition: translate var(--motion-base) var(--motion-ease-out);
	}
	a:active {
		translate: 8px;
	}
	strong {
		font: 400 30px/1.02 var(--font-display);
		letter-spacing: -0.03em;
	}
	span {
		grid-row: 2;
		font: italic 400 17px/1.25 var(--font-accent);
		color: var(--text-soft);
	}
	a :global(svg) {
		grid-area: 1 / 2 / 3 / 3;
		color: var(--accent);
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
</style>
