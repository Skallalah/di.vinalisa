<script lang="ts">
	import { flip } from 'svelte/animate';
	import { meId, type Standing } from '#lib/domain/evening.ts';
	import Avatar from '../Avatar.svelte';

	/** Le classement. Il montre d'abord les places d'avant, puis chacun prend la sienne. */
	let {
		standings,
		isReady = true,
		showGains = true
	}: { standings: readonly Standing[]; /** Faux tant que le classement est hors de l'écran. */
		isReady?: boolean; showGains?: boolean } = $props();

	let isSettled = $state(false);
	let isStill = $state(false);
	$effect(() => {
		isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!isReady) return;
		const timer = setTimeout(() => (isSettled = true), isStill || !showGains ? 0 : 600);
		return () => clearTimeout(timer);
	});
	const rows = $derived(
		isSettled ? standings : standings.toSorted((a, b) => b.points - b.gained - (a.points - a.gained))
	);
	const best = $derived(Math.max(1, ...standings.map(({ points }) => points)));
</script>

<ol aria-label="Classement">
	{#each rows as { id, name, points, gained, rank } (id)}
		<li class={{ me: id === meId }} animate:flip={{ duration: isStill ? 0 : 800 }}>
			<b>{isSettled ? rank : ''}</b>
			<Avatar {name} size={40} />
			<span class="line">
				<strong>{name}</strong>
				<i style:scale="{(isSettled ? points : points - gained) / best} 1"></i>
			</span>
			<em class={{ shown: showGains && isSettled && gained }}>+{gained}</em>
			<span class="points">{isSettled ? points : points - gained}<span class="visually-hidden"> points</span></span>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		gap: 12px;
	}
	li {
		display: grid;
		grid-template-columns: 22px 40px 1fr auto 44px;
		align-items: center;
		gap: 10px;
	}
	b,
	.points {
		font: 400 32px/1 var(--font-display);
		font-variant-numeric: lining-nums tabular-nums;
	}
	b {
		font-size: 24px;
		opacity: 0.75;
	}
	.points {
		text-align: right;
	}
	.line {
		display: grid;
		gap: 6px;
	}
	strong {
		font-weight: 600;
		line-height: 1.1;
	}
	.me strong {
		font-weight: 800;
		color: #f3cf85;
	}
	i {
		height: 6px;
		border-radius: 3px;
		background: linear-gradient(90deg, #8e3436, #d99a80);
		transform-origin: 0 50%;
		transition: scale 900ms var(--motion-ease-out);
	}
	.me i {
		background: linear-gradient(90deg, #b9823a, #f3cf85);
	}
	em {
		font: italic 400 19px/1 var(--font-accent);
		color: #f3cf85;
		opacity: 0;
		translate: 0 10px;
		transition:
			opacity var(--motion-base),
			translate var(--motion-base) var(--motion-spring);
	}
	em.shown {
		opacity: 1;
		translate: 0;
	}
</style>
