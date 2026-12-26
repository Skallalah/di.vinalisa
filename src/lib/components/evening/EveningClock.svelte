<script lang="ts">
	import { untrack } from 'svelte';
	import { meId } from '#lib/domain/evening.ts';
	import { nextSimulatedStep } from '#lib/domain/evening-simulation.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';

	/** Fait vivre les personnes simulées, quel que soit l'écran. C'est ici qu'arriveraient les messages d'un serveur. */
	const moment = $derived.by(() => {
		const evening = eveningState.current;
		if (!evening) return '';
		const { id, phase, round, participants, answers } = evening;
		// Mes réglages en cours ne remettent pas l'attente à zéro.
		return [id, phase, round, participants.length, Object.keys(answers[round]).length, meId in answers[round]].join('/');
	});
	$effect(() => {
		const step = moment ? untrack(() => nextSimulatedStep(eveningState.current!)) : undefined;
		if (!step) return;
		const timer = setTimeout(() => eveningState.apply(step.apply), step.delayMs);
		return () => clearTimeout(timer);
	});
</script>
