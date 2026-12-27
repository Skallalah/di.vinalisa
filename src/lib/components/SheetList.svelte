<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import Icon from './Icon.svelte';

	/** Un sommaire : un titre, une phrase, une flèche par ligne. */
	let { links }: { links: readonly { href: string; title: string; lead: string }[] } = $props();
</script>

<ul>
	{#each links as { href, title, lead } (href)}
		<li><a {href}><strong>{title}</strong><span>{typeset(lead)}</span><Icon name="next" size={20} /></a></li>
	{/each}
</ul>

<style>
	li {
		border-top: 1px solid #dddbd8;
	}
	li:last-child {
		border-bottom: 1px solid #dddbd8;
	}
	a {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 1px 14px;
		padding: 15px var(--gutter) 16px;
		transition: background-color var(--motion-fast);
	}
	a:active {
		background: #ecebe9;
	}
	strong {
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.022em;
	}
	span {
		grid-row: 2;
		font-size: 15px;
		line-height: 1.3;
		color: var(--text-soft);
	}
	a :global(svg) {
		grid-area: 1 / 2 / 3 / 3;
		color: var(--color-wine);
	}
</style>
