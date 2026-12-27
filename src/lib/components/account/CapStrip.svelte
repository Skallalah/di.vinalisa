<script lang="ts">
	import type { Badge } from '#lib/domain/badges.ts';
	import { metalNames } from '../MetalPips.svelte';
	import CapThumb from './CapThumb.svelte';

	/** Mes capsules en une rangée : les obtenues d'abord, puis les plus proches. Chacune ouvre son détail. */
	let { badges }: { badges: readonly Badge[] } = $props();
	const row = $derived(badges.toSorted((a, b) => Number(!!b.metal) - Number(!!a.metal) || b.count / b.goal - a.count / a.goal));
</script>

<ul aria-label="Mes capsules">
	{#each row as badge (badge.id)}
		<li>
			<a href="/compte/capsules?capsule={badge.id}">
				<span class={{ missing: !badge.metal }}><CapThumb face={badge} size={74} /></span>
				<strong>{badge.title}</strong>
				<span class="state">{badge.metal ? metalNames[badge.metal] : `${badge.count} sur ${badge.goal}`}</span>
			</a>
		</li>
	{/each}
</ul>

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
	.missing {
		opacity: 0.45;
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
