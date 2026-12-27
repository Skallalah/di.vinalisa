<script lang="ts">
	/** Le titre signature de la charte : capitales grasses inclinées, puis une ligne en italique. */
	let { main, sub, level = 1 }: { main: string; sub?: string; /** 2 pour une partie de page. */ level?: 1 | 2 } = $props();
</script>

<svelte:element this={`h${level}`}>
	<span class="main">{main}</span>
	{#if sub}<span class="sub">{sub}</span>{/if}
</svelte:element>

<style>
	:is(h1, h2) {
		color: var(--title, currentColor);
		display: grid;
		justify-items: start;
	}
	.main {
		font: italic 800 clamp(38px, 11.500vw, 54px) / 0.92 var(--font-ui);
		letter-spacing: -0.035em;
		text-transform: uppercase;
	}
	.sub {
		font: italic 400 clamp(24px, 7vw, 32px) / 1.1 var(--font-accent);
		margin-top: 4px;
	}
</style>
