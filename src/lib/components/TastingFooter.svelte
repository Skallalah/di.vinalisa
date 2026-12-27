<script lang="ts">
	import { page } from '$app/state';
	import { stepsAt } from '#lib/domain/tasting-steps.ts';
	import { link, pathIn } from '#lib/paths.ts';

	/** Un rond par étape : on avance et on revient en les touchant. */
	const steps = $derived(stepsAt(pathIn(page.url)));
	const index = $derived(steps.findIndex((step) => step.path === pathIn(page.url)));
</script>

<nav aria-label="Étapes">
	{#each steps as step, at (step.path)}
		<a
			href={link(step.path)}
			aria-label="Étape {at + 1}, {step.label}"
			aria-current={at === index ? 'step' : undefined}
			class={{ done: at < index }}><i></i></a
		>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		margin: 8px 0 0 -15px;
	}
	a {
		display: grid;
		place-items: center;
		min-width: 44px;
		height: 46px;
	}
	i {
		width: 14px;
		height: 14px;
		border-radius: 7px;
		border: 2px solid var(--accent);
		transition: width var(--motion-base) var(--motion-spring);
	}
	.done i,
	[aria-current] i {
		background: var(--accent);
	}
	[aria-current] i {
		width: 32px;
	}
</style>
