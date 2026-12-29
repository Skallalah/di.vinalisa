<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';
	import type { DrawingName } from '#lib/design/drawings/index.ts';
	import Drawing from './Drawing.svelte';
	import Icon from './Icon.svelte';
	import { link } from '#lib/paths.ts';

	/** Un sommaire : un dessin s'il existe, un titre, une phrase. Posé dès l'arrivée, seule la ligne touchée répond. */
	let { links, label }: { links: readonly { href: string; title: string; lead?: string; drawing?: DrawingName }[]; label?: string } = $props();
</script>

<ul aria-label={label}>
	{#each links as { href, title, lead, drawing } (href)}
		<li>
			<a href={link(href)}>
				{#if drawing}<Drawing name={drawing} size={54} />{/if}
				<span class="words"><strong>{title}</strong>{#if lead}<span>{typeset(lead)}</span>{/if}</span>
				<Icon name="next" size={22} />
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		padding-inline: var(--gutter);
	}
	li {
		border-top: 1px solid var(--rule);
	}
	a {
		display: flex;
		align-items: center;
		gap: 16px;
		padding-block: 18px 20px;
		transition: translate var(--motion-base) var(--motion-ease-out);
	}
	a:active {
		translate: 8px;
	}
	.words {
		flex: 1;
		min-width: 0;
	}
	strong {
		display: block;
		font: 400 30px/1.02 var(--font-display);
		letter-spacing: -0.03em;
	}
	.words span {
		display: block;
		margin-top: 3px;
		font: italic 400 var(--lead-size, 17px)/1.25 var(--font-accent);
		color: var(--text-soft);
	}
	a > :global(svg) {
		flex: none;
		color: var(--accent);
	}
</style>
