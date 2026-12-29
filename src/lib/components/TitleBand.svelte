<script lang="ts">
	import type { Snippet } from 'svelte';
	import BrandTitle from './BrandTitle.svelte';

	/** Le bandeau qui ouvre un onglet : la même hauteur et le même bord oblique partout, bordeaux pour les actus, noir ailleurs. */
	let { main, sub, tone = 'ink', children }: { main: string; sub?: string; tone?: 'ink' | 'wine'; children?: Snippet } = $props();
</script>

<header class={tone}>
	<BrandTitle {main} {sub} />
	{@render children?.()}
</header>

<style>
	header {
		--title: #fff;
		position: relative;
		flex: none;
		height: calc(170px + env(safe-area-inset-top));
		padding-inline: var(--gutter);
		background: var(--color-ink);
		color: #fff;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 20px), 0 100%);
	}
	/* Le titre se tient au milieu du bandeau, son bas oblique compris. */
	header {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-top: env(safe-area-inset-top);
		padding-bottom: 10px;
	}
	.wine {
		background: var(--color-wine);
	}
	header :global(.main) {
		white-space: nowrap;
		font-size: min(11.1vw, 52px);
	}
</style>
