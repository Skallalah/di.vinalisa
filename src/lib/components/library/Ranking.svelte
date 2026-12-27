<script lang="ts">
	import { grapes } from '#lib/domain/grapes.ts';
	import { grapeRankings } from '#lib/domain/library.ts';
	import Steps from './Steps.svelte';
	import { link } from '#lib/paths.ts';

	let index = $state(0);
	const hrefOf = (name: string) => link(`/ressources/cepages/${grapes.find((grape) => grape.name === name)!.slug}`);
</script>

<Steps label="Classement" options={grapeRankings.map(({ place }) => place)} value={index} onchange={(next) => (index = next)} />
{#key index}
	<ol aria-label="Classement, {grapeRankings[index].place}">
		{#each grapeRankings[index].names as name, position (name)}
			<li style:--delay="{position * 35}ms"><a href={hrefOf(name)}><b>{position + 1}</b>{name}</a></li>
		{/each}
	</ol>
{/key}

<style>
	li {
		border-bottom: 1px solid var(--rule);
		animation: rise var(--motion-base) var(--delay) var(--motion-ease-out) backwards;
	}
	a {
		display: grid;
		grid-template-columns: 52px 1fr;
		align-items: center;
		min-height: 54px;
		font: 400 23px/1.1 var(--font-display);
		letter-spacing: -0.015em;
	}
	b {
		font: 400 31px/1 var(--font-display);
		font-variant-numeric: lining-nums;
		color: var(--accent);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
</style>
