<script lang="ts">
	import BackButton from '#lib/components/BackButton.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import IssueCover from '#lib/components/gazette/IssueCover.svelte';
	import { eveningMood } from '#lib/design/palettes.ts';
	import { concept, issues } from '#lib/domain/gazette.ts';
	import { typeset } from '#lib/domain/format.ts';
</script>

<svelte:head><title>La Gazette | Di.Vinalisa</title></svelte:head>

<PageMood mood={eveningMood} band="gazette">
	<header>
		<BackButton href="/ressources" label="Retour aux ressources" />
		<BrandTitle main="La Gazette" />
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
</PageMood>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 12px;
	}
	header :global(a) {
		margin: 0 0 26px -10px;
	}
	.issues {
		display: flex;
		gap: 20px;
		padding: 20px var(--gutter) 40px;
		overflow-x: auto;
		scroll-padding-inline: var(--gutter);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.issues li {
		flex: 0 0 78%;
		scroll-snap-align: start;
		container-type: inline-size;
		view-timeline: --cover inline;
	}
	/* Des carnets posés sous la lampe, qu'on redresse en les prenant. */
	.issues a {
		display: block;
		aspect-ratio: 0.707;
		box-shadow: 0 26px 40px -18px rgb(0 0 0 / 0.75);
		rotate: -1.500deg;
		transition: rotate var(--motion-slow) var(--motion-spring), scale var(--motion-base) var(--motion-ease-out);
	}
	.issues li:nth-child(even) a {
		rotate: 1.500deg;
	}
	.issues a:active {
		rotate: 0deg;
		scale: 1.02;
	}
	section {
		padding: 16px var(--gutter) 56px;
	}
	h2 {
		font-size: 46px;
		letter-spacing: -0.04em;
	}
	dl {
		display: grid;
		gap: 30px;
		margin-top: 28px;
	}
	dt {
		font: italic 400 25px/1.15 var(--font-accent);
	}
	dd {
		margin-top: 6px;
		color: var(--text-soft);
	}
</style>
