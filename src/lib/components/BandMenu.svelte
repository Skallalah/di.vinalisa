<script lang="ts">
	import type { DrawingName } from '#lib/design/drawings/index.ts';
	import { typeset } from '#lib/domain/format.ts';
	import { link } from '#lib/paths.ts';
	import Drawing from './Drawing.svelte';

	/**
	 * Un sommaire de peu d'entrées : elles se partagent tout l'écran, en bandeaux inclinés comme au sommaire des ressources.
	 * Le dessin et le titre changent de côté d'un bandeau à l'autre ; le dessin réagit au doigt.
	 */
	let { links, label }: { links: readonly { href: string; title: string; lead?: string; drawing?: DrawingName }[]; label: string } = $props();
</script>

<ul aria-label={label} class={{ few: links.length < 3 }}>
	{#each links as { href, title, lead, drawing }, index (href)}
		<li style:--shade="{(index + 1) * (links.length < 3 ? 11 : 8)}%" style:--late="{index * 70}ms" class={{ mirrored: index % 2 }}>
			<a href={link(href)}>
				{#if drawing}<span class="art"><Drawing name={drawing} size={150} /></span>{/if}
				<span class="words"><strong>{typeset(title)}</strong>{#if lead}<span>{typeset(lead)}</span>{/if}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		--slant: 20px;
		flex: 1;
		display: flex;
		flex-direction: column;
		/* Le bandeau du titre finit en oblique : remonté d'une demi-pente, son milieu tombe sur le titre. */
		margin-top: calc(var(--slant) * -0.5);
	}
	li {
		flex: 1 1 0;
		display: grid;
	}
	li + li {
		margin-top: calc(-1 * var(--slant));
	}
	a {
		display: grid;
		grid-template-columns: 39% minmax(0, 1fr);
		align-items: center;
		gap: 12px;
		/* Le même creux en haut et en bas : dessin et titre au milieu de ce qu'on voit du bandeau. */
		padding: calc(var(--slant) + 2px) var(--gutter);
		background: color-mix(in srgb, var(--ground), #000 var(--shade));
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
	}
	.mirrored a {
		grid-template-columns: minmax(0, 1fr) 39%;
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	.mirrored .art {
		order: 1;
	}
	.art {
		--side: clamp(84px, 13svh, 116px);
		display: grid;
		place-items: center;
		animation: land var(--motion-reveal) var(--motion-spring) var(--late) backwards;
	}
	.few .art {
		--side: clamp(120px, 36vw, 160px);
	}
	.art :global(i) {
		width: var(--side);
		height: var(--side);
		transition: transform var(--motion-base) var(--motion-spring);
	}
	a:active .art :global(i) {
		transform: scale(1.14) rotate(-7deg);
	}
	.mirrored a:active .art :global(i) {
		transform: scale(1.14) rotate(7deg);
	}
	strong {
		display: block;
		font: 400 clamp(31px, 9.200vw, 40px) / 0.98 var(--font-display);
		letter-spacing: -0.035em;
		text-wrap: balance;
	}
	.few strong {
		font-size: clamp(33px, 9.900vw, 44px);
	}
	.words span {
		display: block;
		margin-top: 8px;
		font: italic 400 18px/1.25 var(--font-accent);
		text-wrap: balance;
	}
	/* Écran court : les quatre bandeaux tiennent quand même sans défiler. */
	@media (max-height: 720px) {
		ul:not(.few) {
			--slant: 15px;
		}
		ul:not(.few) .art {
			--side: 74px;
		}
		ul:not(.few) strong {
			font-size: 30px;
		}
	}
	a:focus-visible {
		outline-offset: -10px;
	}
	@keyframes land {
		from {
			opacity: 0;
			transform: scale(0.7) rotate(-10deg);
		}
	}
</style>
