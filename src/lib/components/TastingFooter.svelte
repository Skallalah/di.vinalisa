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
	{#if children}{@render children()}{:else if next}<a class="button next" href={next.path}>{next.label}</a>{/if}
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
	/* La progression en filets, comme en tête de la Gazette. */
	i {
		width: 25px;
		height: 3px;
		background: var(--grey-3);
		transform: skewX(-24deg);
		transition: background-color var(--motion-base), height var(--motion-base) var(--motion-spring);
	}
	.done i,
	[aria-current] i {
		background: var(--color-ink);
	}
	[aria-current] i {
		height: 7px;
	}
	.next {
		min-width: 148px;
		min-height: 50px;
	}
</style>
