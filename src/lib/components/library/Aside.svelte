<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';

	/** La remarque de la Gazette, avec son sourire : le brun de la charte la détache du beige. */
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
		padding: 26px var(--gutter);
		background: var(--color-brown);
		color: #fff;
	}
	p {
		font: italic 400 19px/1.34 var(--font-accent);
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
</style>
