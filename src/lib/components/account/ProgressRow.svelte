<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '../Icon.svelte';

	/** Une ligne qui dit une part accomplie et s'ouvre sur ce qui la compose. */
	let {
		title,
		tasted,
		total,
		percent,
		isOpen,
		isNested = false,
		ontoggle,
		children
	}: {
		title: string;
		tasted: number;
		total: number;
		percent: number;
		isOpen: boolean;
		isNested?: boolean;
		ontoggle: () => void;
		children: Snippet;
	} = $props();
</script>

<li class={{ nested: isNested }}>
	<button aria-expanded={isOpen} onclick={ontoggle}>
		<strong>{title}</strong>
		<span class="count">{tasted} sur {total}</span>
		<b class={{ none: !percent }}>{percent}&nbsp;%</b>
		<span class={['arrow', { open: isOpen }]}><Icon name="down" size={18} /></span>
		<span class="bar"><i style:width="{percent}%"></i></span>
	</button>
	{#if isOpen}{@render children()}{/if}
</li>

<style>
	button {
		display: grid;
		grid-template-columns: 1fr auto 3.200em 18px;
		align-items: baseline;
		column-gap: 10px;
		width: 100%;
		padding-block: 15px 13px;
		text-align: left;
	}
	strong {
		font: 400 25px/1.1 var(--font-display);
		letter-spacing: -0.03em;
	}
	.count {
		font-size: 14px;
		font-weight: 600;
		color: var(--text-soft);
		white-space: nowrap;
	}
	b {
		text-align: right;
		font-weight: 800;
		font-variant-numeric: tabular-nums;
		color: var(--accent);
	}
	.none {
		font-weight: 600;
		color: var(--text-soft);
	}
	.arrow {
		align-self: center;
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	.open {
		rotate: 180deg;
	}
	.bar {
		grid-column: 1 / -1;
		height: 5px;
		margin-top: 10px;
		border-radius: 3px;
		overflow: hidden;
		background: var(--rule);
	}
	i {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: var(--accent);
	}
	/* Un cran plus bas : en retrait, plus petit, plus fin. */
	.nested {
		padding-left: 18px;
	}
	.nested strong {
		font: 700 16px/1.25 var(--font-ui);
		letter-spacing: 0;
	}
	.nested button {
		padding-block: 12px 10px;
	}
	.nested .bar {
		height: 3px;
		margin-top: 8px;
	}
</style>
