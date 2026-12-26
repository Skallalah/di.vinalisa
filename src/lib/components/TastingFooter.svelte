<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { stepsAt } from '#lib/domain/tasting-steps.ts';

	/** `children` remplace le lien vers l'étape suivante, pour la dernière étape. */
	let { children }: { children?: Snippet } = $props();

	const steps = $derived(stepsAt(page.url.pathname));
	const index = $derived(steps.findIndex((step) => step.path === page.url.pathname));
	const next = $derived(steps[index + 1]);
</script>

<div class="footer">
	<nav aria-label="Étapes">
		{#each steps as step, at (step.path)}
			<a
				href={step.path}
				aria-label="Étape {at + 1}, {step.label}"
				aria-current={at === index ? 'step' : undefined}
				class={{ done: at < index }}><i></i></a
			>
		{/each}
	</nav>
	{#if children}{@render children()}{:else if next}<a class="next" href={next.path}>{next.label}</a>{/if}
</div>

<style>
	.footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 8px;
	}
	nav {
		display: flex;
		margin-left: -9px;
	}
	nav a {
		display: grid;
		place-items: center;
		width: 33px;
		height: 46px;
	}
	i {
		width: 12px;
		height: 12px;
		border-radius: 6px;
		border: 2px solid var(--color-wine);
		transition: width var(--motion-base) var(--motion-spring);
	}
	.done i,
	[aria-current] i {
		background: var(--color-wine);
	}
	[aria-current] i {
		width: 26px;
	}
	.next,
	.footer > :global(button) {
		display: grid;
		place-items: center;
		min-width: 142px;
		min-height: 48px;
		padding-inline: 24px;
		border-radius: 999px;
		background: var(--color-wine);
		color: #fff;
		font-weight: 700;
	}
</style>
