<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';

	/** La remarque de la Gazette, avec son sourire, sur le gris clair de l'originale. */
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
		gap: 18px;
		margin-inline: calc(-1 * var(--gutter));
		padding: 22px 34px 22px var(--gutter);
		background: #dad7d3;
	}
	p {
		font: 500 17px/1.38 var(--font-ui);
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
</style>
