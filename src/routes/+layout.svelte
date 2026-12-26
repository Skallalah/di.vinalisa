<script lang="ts">
	import '../app.css';
	import type { LayoutProps } from './$types';
	import { toCssVariables } from '#lib/design/tokens.ts';
	import TabBar from '#lib/components/TabBar.svelte';

	let { children }: LayoutProps = $props();

	for (const [name, value] of Object.entries(toCssVariables())) {
		document.documentElement.style.setProperty(name, value);
	}
</script>

<main>{@render children()}</main>
<TabBar />

<style>
	main {
		position: relative;
		max-width: var(--page-width);
		min-height: 100dvh;
		margin-inline: auto;
		padding-bottom: var(--tab-bar-height);
	}
</style>
