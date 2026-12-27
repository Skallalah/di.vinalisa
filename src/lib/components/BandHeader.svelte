<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * La manchette du carnet : un bloc noir coupé en biais, le titre en capitales inclinées,
	 * la seconde ligne en italique rejetée à droite. `action` se pose en haut à droite.
	 */
	let { main, sub, action }: { main: string; sub?: string; action?: Snippet } = $props();
</script>

<header class={{ acting: action }}>
	<h1><span>{main}</span> {#if sub}<em>{sub}</em>{/if}</h1>
	{#if action}<div class="action">{@render action()}</div>{/if}
</header>

<style>
	header {
		position: relative;
		padding: calc(20px + env(safe-area-inset-top)) var(--gutter) 38px;
		background: #000;
		color: #fff;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 22px), 0 100%);
	}
	h1 {
		display: grid;
	}
	span {
		font: italic 800 clamp(25px, 7.500vw, 35px) / 1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	em {
		justify-self: end;
		font: italic 400 clamp(26px, 7.600vw, 35px) / 1 var(--font-accent);
	}
	.action {
		position: absolute;
		top: calc(15px + env(safe-area-inset-top));
		right: 10px;
		--color-ink: #fff;
	}
</style>
