<script lang="ts">
	import { untrack } from 'svelte';
	import { advance, computeStandings, meId, type Evening } from '#lib/domain/evening.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import EveningFrame from './EveningFrame.svelte';
	import MainAction from './MainAction.svelte';
	import RevealStage from './RevealStage.svelte';
	import Standings from './Standings.svelte';

	/** La révélation, puis le classement qui bouge, puis le vin suivant. */
	let { evening }: { evening: Evening } = $props();

	const isLast = $derived(evening.round + 1 === evening.wines.length);
	const next = $derived(
		evening.role === 'host' ? (isLast ? 'Clore la soirée' : 'Lancer le vin suivant') : isLast ? 'Voir le bilan' : 'Vin suivant'
	);
	const isReplay = untrack(() => eveningState.hasSeenReveal);
	let isRevealed = $state(isReplay);

	function showStandings() {
		isRevealed = true;
		eveningState.markRevealSeen();
	}
	let ranking = $state<HTMLElement>();
	let hasSeenRanking = $state(false);
	$effect(() => {
		if (!ranking) return;
		const observer = new IntersectionObserver(([entry]) => (hasSeenRanking ||= entry.isIntersecting), { threshold: 0.6 });
		observer.observe(ranking);
		return () => observer.disconnect();
	});
	const showRanking = () =>
		ranking?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	function goOn() {
		eveningState.apply(advance);
		scrollTo(0, 0);
	}
</script>

<EveningFrame title="La révélation">
	<RevealStage
		wine={evening.wines[evening.round]}
		guess={evening.answers[evening.round][meId]?.guess}
		isStill={isReplay}
		number={evening.round + 1}
		onrevealed={showStandings}
	/>
	{#if isRevealed}
		<section bind:this={ranking}>
			<h2>Le classement</h2>
			<Standings standings={computeStandings(evening)} isReady={hasSeenRanking} />
		</section>
		<MainAction onclick={hasSeenRanking ? goOn : showRanking}>{hasSeenRanking ? next : 'Voir le classement'}</MainAction>
	{/if}
</EveningFrame>

<style>
	section {
		padding: 22px var(--gutter) 10px;
	}
	h2 {
		margin-bottom: 14px;
		font: italic 800 34px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
</style>
