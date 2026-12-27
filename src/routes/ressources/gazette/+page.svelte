<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import IssueCover from '#lib/components/gazette/IssueCover.svelte';
	import { concept, issues } from '#lib/domain/gazette.ts';
	import { typeset } from '#lib/domain/format.ts';
</script>

<svelte:head><title>La Gazette | Di.Vinalisa</title></svelte:head>

<div class="page">
	<header>
		<a href="/ressources" aria-label="Retour aux ressources"><Icon name="back" /></a>
		<h1>La Gazette</h1>
	</header>
	<ul class="issues" aria-label="Numéros">
		{#each issues as issue (issue.number)}
			<li>
				<a href="/ressources/gazette/{issue.number}" aria-label="Carnet de dégustation numéro {issue.number}, {issue.date}"><IssueCover {issue} /></a>
			</li>
		{/each}
	</ul>
	<section>
		<h2>Le concept</h2>
		<dl>
			{#each concept as { title, text } (title)}<div><dt>{typeset(title)}</dt><dd>{typeset(text)}</dd></div>{/each}
		</dl>
	</section>
</div>

<style>
	.page {
		min-height: 100svh;
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(44px + var(--bottom-height) - var(--tab-bar-height));
		overflow: clip;
		background: #000;
		color: #fff;
	}
	header {
		padding: calc(12px + env(safe-area-inset-top)) var(--gutter) 26px;
	}
	header a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: 0 0 10px -12px;
	}
	h1 {
		font-size: clamp(46px, 14.200vw, 68px);
		line-height: 0.95;
		letter-spacing: -0.035em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.issues {
		display: flex;
		gap: 14px;
		padding-inline: var(--gutter);
		overflow-x: auto;
		scroll-padding-inline: var(--gutter);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.issues li {
		flex: 0 0 80%;
		scroll-snap-align: start;
		container-type: inline-size;
	}
	.issues a {
		display: block;
		aspect-ratio: 0.707;
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	.issues a:active {
		scale: 0.98;
	}
	section {
		padding: 48px var(--gutter) 0;
	}
	h2 {
		font-size: 38px;
		letter-spacing: -0.035em;
	}
	dl {
		display: grid;
		gap: 22px;
		margin-top: 20px;
	}
	dt {
		font: italic 400 23px/1.15 var(--font-accent);
	}
	dd {
		margin-top: 3px;
		color: rgb(255 255 255 / 0.8);
	}
</style>
