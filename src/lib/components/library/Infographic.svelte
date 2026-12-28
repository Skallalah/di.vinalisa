<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Une infographie dans la page : son titre en capitales inclinées, sa suite en italique. Ni cadre, ni fond. */
	let { title, sub, children }: { title: string; sub?: string; children: Snippet } = $props();
</script>

<section>
	<h2>{title}{#if sub}{' '}<em>{sub}</em>{/if}</h2>
	{@render children()}
</section>

<style>
	section {
		padding-top: 30px;
		border-top: 1px solid var(--rule);
	}
	h2 {
		font: italic 800 clamp(31px, 9.200vw, 40px) / 0.96 var(--font-ui);
		letter-spacing: -0.035em;
		text-align: center;
		text-transform: uppercase;
		color: var(--color-ink);
	}
	em {
		display: block;
		margin-top: 4px;
		font: italic 400 0.76em/1.1 var(--font-accent);
		letter-spacing: 0;
		text-transform: none;
	}
</style>
