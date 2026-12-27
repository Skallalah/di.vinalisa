<script lang="ts">
	import type { Badge } from '#lib/domain/badges.ts';
	import { metalNames } from '../MetalPips.svelte';
	import CapThumb from './CapThumb.svelte';
	import { link } from '#lib/paths.ts';

	/** Les capsules que j'ai, la plus précieuse d'abord. Chacune ouvre son détail ; celles à venir attendent sur leur page. */
	let { badges }: { badges: readonly Badge[] } = $props();
	const order = ['gold', 'silver', 'copper'];
	const earned = $derived(badges.flatMap(({ metal, ...badge }) => (metal ? [{ ...badge, metal }] : [])).sort((a, b) => order.indexOf(a.metal) - order.indexOf(b.metal)));
</script>

{#if earned.length}
<ul aria-label="Mes capsules">
	{#each earned as badge (badge.id)}
		<li>
			<a href={link(`/compte/capsules?capsule=${badge.id}`)}>
				<CapThumb face={badge} size={74} />
				<strong>{badge.title}</strong>
				<span class="state">{metalNames[badge.metal]}</span>
			</a>
		</li>
	{/each}
</ul>
{:else}
	<p>Ta première capsule t’attend.</p>
{/if}

<style>
	ul {
		display: flex;
		gap: 10px;
		padding: 12px var(--gutter) 4px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: none;
	}
	a {
		display: grid;
		justify-items: center;
		width: 88px;
		text-align: center;
	}
	p {
		padding: 8px var(--gutter);
	}
	strong {
		margin-top: 8px;
		font-size: 14px;
		font-weight: 700;
		line-height: 1.15;
	}
	.state {
		margin-top: 3px;
		font-size: 13px;
		color: var(--text-soft);
	}
</style>
