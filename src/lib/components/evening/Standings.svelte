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
			<Avatar {name} size={36} />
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
	}
	li {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: 26px 37px minmax(0, 1fr) auto 46px;
		align-items: center;
		gap: 9px;
		min-height: 68px;
		padding-inline: 12px 14px;
		border-bottom: 1px solid rgb(255 255 255 / 0.26);
	}
	/* Ma ligne est en négatif : un bloc blanc coupé en biais, qu'on repère d'un coup d'œil. */
	.me::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: #fff;
		clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
	}
	.me {
		color: #000;
		border-bottom-color: transparent;
	}
	b,
	.points {
		font: 400 38px/1 var(--font-display);
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums tabular-nums;
	}
	b {
		font: italic 800 30px/1 var(--font-ui);
	}
	.points {
		text-align: right;
	}
	.line {
		display: grid;
		gap: 7px;
		min-width: 0;
	}
	strong {
		overflow: hidden;
		font-weight: 600;
		line-height: 1.1;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.me strong {
		font-weight: 800;
	}
	i {
		height: 8px;
		background: currentColor;
		clip-path: polygon(5px 0, 100% 0, calc(100% - 5px) 100%, 0 100%);
		transform-origin: 0 50%;
		transition: scale 900ms var(--motion-ease-out);
	}
	/* Ce qui vient d'être gagné : un parallélogramme inversé et son signe « + ». */
	em {
		padding: 3px 9px 4px;
		background: #fff;
		color: #000;
		clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
		font: italic 800 15px/1.2 var(--font-ui);
		opacity: 0;
		translate: 0 10px;
		transition:
			opacity var(--motion-base),
			translate var(--motion-base) var(--motion-spring);
	}
	.me em {
		background: #000;
		color: #fff;
	}
	em.shown {
		opacity: 1;
		translate: 0;
	}
</style>
