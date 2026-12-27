<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';

	/** La remarque de la Gazette, avec son sourire. */
	let { text }: { text: string } = $props();
</script>

<aside>
	<svg viewBox="0 0 48 34" width="44" aria-hidden="true"><path d="M17 5v6M29 4v6M6 17c7 15 29 15 37-2M4 18l4-3M41 13l4 3" /></svg>
	<p>{typeset(text)}</p>
</aside>

<style>
	aside {
		display: grid;
		grid-template-columns: 44px 1fr;
		align-items: center;
		gap: 16px;
		padding: 18px 20px;
		background: var(--color-linen);
		color: var(--color-ink);
	}
	p {
		font: italic 400 18px/1.32 var(--font-accent);
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
</style>
