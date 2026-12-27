<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { regionalTitle, type GroupProgress } from '#lib/domain/progress.ts';
	import Icon from '../Icon.svelte';
	import ProgressRow from './ProgressRow.svelte';

	/** Les sous-régions d'une région ; chacune s'ouvre sur ses appellations. */
	let {
		groups,
		label,
		isNested = false,
		onopen
	}: { groups: readonly GroupProgress[]; label: string; isNested?: boolean; onopen?: (group?: GroupProgress) => void } = $props();

	const opened = new SvelteSet<string>();
	/** Les plus avancées d'abord ; les appellations régionales ferment la marche. */
	const isRegional = ({ title }: GroupProgress) => Number(title === regionalTitle);
	const rows = $derived(groups.toSorted((a, b) => isRegional(a) - isRegional(b) || b.percent - a.percent));
	function toggle(group: GroupProgress) {
		if (!opened.delete(group.title)) opened.add(group.title);
		onopen?.(opened.has(group.title) ? group : undefined);
	}
</script>

<ul aria-label={label}>
	{#each rows as group (group.title)}
		<ProgressRow
			title={group.title}
			tasted={group.tastedCount}
			total={group.appellations.length}
			percent={group.percent}
			isOpen={opened.has(group.title)}
			{isNested}
			ontoggle={() => toggle(group)}
		>
			<ul class="names" aria-label={group.title}>
				{#each group.appellations.toSorted((a, b) => b.wines.length - a.wines.length) as { name, wines } (name)}
					<li class={{ tasted: wines.length }}>
						{#if wines.length}<Icon name="check" size={18} />{/if}
						<span>{name}</span>
						{#if wines.length}<small>{wines.length}&nbsp;vin{wines.length > 1 ? 's' : ''}</small>{/if}
					</li>
				{/each}
			</ul>
		</ProgressRow>
	{/each}
</ul>

<style>
	.names {
		padding: 2px 0 14px;
	}
	.names li {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 34px;
		padding-left: 26px;
		font-size: 15px;
		line-height: 1.2;
		color: var(--text-soft);
	}
	.names .tasted {
		padding-left: 0;
		font-weight: 700;
		color: var(--accent);
	}
	small {
		margin-left: auto;
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
		white-space: nowrap;
	}
</style>
