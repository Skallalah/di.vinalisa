<script lang="ts">
	import { describeWine } from '#lib/domain/format.ts';
	import type { AppellationGroup } from '#lib/domain/region-guide.ts';
	import BottleStage from '../BottleStage.svelte';
	import { link } from '#lib/paths.ts';

	/** Toutes les AOC d'une région. Une AOC goûtée prend toute la ligne, avec ses bouteilles ; les autres attendent en gris. */
	let { groups }: { groups: readonly AppellationGroup[] } = $props();

	const byTasted = ({ appellations }: AppellationGroup) =>
		[...appellations].sort((a, b) => Number(!!b.wines.length) - Number(!!a.wines.length));
</script>

{#snippet board(group: AppellationGroup)}
	<ul aria-label={group.area ?? 'Appellations'}>
		{#each byTasted(group) as { name, wines } (name)}
			{#if wines.length}
				<li class="tasted">
					<div>
						<strong>{name}</strong>
						<span>{wines.length > 1 ? `${wines.length} bouteilles goûtées` : describeWine(wines[0])}</span>
					</div>
					{#each wines.slice(0, 3) as wine (wine.id)}
						<a href={link(`/collection/${wine.id}`)} aria-label="{wine.title}, {describeWine(wine)}"><i><BottleStage {wine} /></i></a>
					{/each}
				</li>
			{:else}
				<li>{name}</li>
			{/if}
		{/each}
	</ul>
{/snippet}

{#snippet pie({ tastedCount, appellations, percent }: AppellationGroup)}
	<span class="pie" style:--part="{percent}%" role="img" aria-label="{percent} % goûtées"></span>
	<small>{tastedCount} sur {appellations.length}</small>
{/snippet}

{#each groups as group (group.area ?? '')}
	{#if group.isOther && groups.length > 1}
		<details open={group.tastedCount > 0}>
			<summary>{@render pie(group)}<h3>{group.area}</h3></summary>
			{@render board(group)}
		</details>
	{:else}
		<section>
			<header>{@render pie(group)}<h3>{group.area ?? 'Toute la région'}</h3></header>
			{@render board(group)}
			{#if group.note}<p>{group.note}</p>{/if}
		</section>
	{/if}
{/each}

<style>
	section,
	details {
		padding-block: 4px 8px;
	}
	header,
	summary {
		display: grid;
		grid-template-columns: 46px 1fr;
		align-items: center;
		column-gap: 14px;
		margin-bottom: 14px;
	}
	summary {
		position: relative;
		list-style: none;
		cursor: pointer;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		position: absolute;
		right: 6px;
		font: 300 34px/1 var(--font-ui);
	}
	[open] > summary::after {
		content: '−';
	}
	h3 {
		grid-area: 1 / 2;
		align-self: end;
		font-size: 25px;
		letter-spacing: -0.02em;
	}
	small {
		grid-area: 2 / 2;
		align-self: start;
		font-size: 13.500px;
		font-weight: 600;
		color: var(--text-soft);
	}
	.pie {
		grid-area: 1 / 1 / 3 / 2;
		width: 46px;
		aspect-ratio: 1;
		border-radius: 50%;
		background: conic-gradient(var(--accent) var(--part), var(--rule) 0);
	}
	ul {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}
	li {
		display: grid;
		align-items: center;
		min-height: 50px;
		padding: 7px 18px;
		background: var(--veil);
		color: var(--text-soft);
		font-size: 14.500px;
		font-weight: 600;
		line-height: 1.15;
		overflow-wrap: anywhere;
		clip-path: polygon(11px 0, 100% 0, calc(100% - 11px) 100%, 0 100%);
	}
	.tasted {
		grid-column: 1 / -1;
		display: flex;
		gap: 2px;
		min-height: 104px;
		padding: 0 24px 0 26px;
		background: var(--accent);
		color: var(--on-accent);
		box-shadow: 0 14px 30px -18px rgb(30 4 8 / 0.7);
	}
	.tasted div {
		flex: 1;
	}
	strong {
		display: block;
		font: 400 26px/1.02 var(--font-display);
		letter-spacing: -0.025em;
	}
	.tasted span {
		display: block;
		margin-top: 4px;
		font-weight: 500;
	}
	.tasted a {
		position: relative;
		flex: 0 0 44px;
		height: 104px;
	}
	.tasted i {
		position: absolute;
		top: 7px;
		left: 50%;
		height: 90px;
		transform: translateX(-50%);
	}
	p {
		margin-top: 12px;
		font-size: 14.500px;
		color: var(--text-soft);
	}
</style>
