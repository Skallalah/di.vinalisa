<script lang="ts">
	import { typeset } from '#lib/domain/format.ts';

	/** Le sens du mot, dans le bandeau brun des infographies « Définition ». */
	let { text }: { text: string } = $props();
</script>

<p>{typeset(text)}</p>

<style>
	p {
		margin-inline: calc(-1 * var(--gutter));
		padding: 30px var(--gutter) 32px;
		background: var(--color-brown);
		color: #fff;
		font: 400 25px/1.32 var(--font-display);
		letter-spacing: -0.012em;
		text-align: center;
		text-wrap: balance;
	}
</style>
