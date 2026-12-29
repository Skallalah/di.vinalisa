<script lang="ts">
	import { page } from '$app/state';
	import StepDots from './StepDots.svelte';
	import { stepsAt } from '#lib/domain/tasting-steps.ts';
	import { link, pathIn } from '#lib/paths.ts';

	/** Un rond par étape, sur toute la largeur : on avance et on revient en les touchant. */
	const steps = $derived(stepsAt(pathIn(page.url)));
	const index = $derived(steps.findIndex((step) => step.path === pathIn(page.url)));
</script>

<nav aria-label="Étapes">
	<StepDots count={steps.length} current={index} isLarge hrefOf={(at) => link(steps[at].path)} nameOf={(at) => `Étape ${at + 1}, ${steps[at].label}`} />
</nav>

<style>
	nav {
		margin-top: 8px;
		color: var(--accent);
	}
</style>
