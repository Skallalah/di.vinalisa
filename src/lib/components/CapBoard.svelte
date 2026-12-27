<script lang="ts">
	import { onMount } from 'svelte';
	import { loadCapRenderer, type CapRenderer } from '#lib/caps/cap-renderer.ts';
	import type { Badge } from '#lib/domain/badges.ts';
	import CapPlate from './CapPlate.svelte';
	import MetalPips, { metalNames } from './MetalPips.svelte';

	/**
	 * Le plateau de capsules. Une seule image les dessine toutes ; elles basculent
	 * et accrochent la lumière quand la page défile, et se retournent à leur première apparition.
	 */
	let { badges, next, onselect }: { badges: readonly Badge[]; next?: Badge; onselect: (badge: Badge) => void } = $props();

	let board: HTMLElement;
	let canvas = $state<HTMLCanvasElement>();
	let mode = $state<'loading' | 'webgl' | 'plate'>('loading');
	let renderer: CapRenderer | undefined;
	let frame = 0;
	/** Instant où chaque capsule est entrée à l'écran. */
	const arrivals = new Map<string, number>();
	const flipDuration = 1100;
	const easeOut = (x: number) => 1 - (1 - x) ** 4;
	let isStill = false;

	function draw(now: number) {
		frame = 0;
		if (!canvas || !renderer) return;
		if (renderer.isLost()) return void revive();
		const bounds = board.getBoundingClientRect();
		// Seule la partie visible du plateau est dessinée.
		const top = Math.max(0, -bounds.top - 40);
		const height = Math.min(bounds.height, innerHeight - bounds.top + 40) - top;
		if (height <= 0) return;
		const density = Math.min(devicePixelRatio, 2);
		const [width, tall] = [Math.round(bounds.width * density), Math.round((innerHeight + 80) * density)];
		if (canvas.width !== width || canvas.height !== tall) Object.assign(canvas, { width, height: tall });
		canvas.style.transform = `translateY(${top}px)`;
		const image = renderer.begin(width, tall);
		let isMoving = false;
		let order = 0;
		for (const slot of board.querySelectorAll<HTMLElement>('[data-slot]')) {
			const box = slot.getBoundingClientRect();
			if (box.bottom < -20 || box.top > innerHeight + 20) continue;
			const badge = badges.find(({ id }) => id === slot.dataset.slot)!;
			const key = slot.dataset.key!;
			if (!arrivals.has(key)) arrivals.set(key, now + (order++ % 3) * 110);
			const arrival = isStill ? 1 : Math.min(1, Math.max(0, (now - arrivals.get(key)!) / flipDuration));
			if (arrival < 1) isMoving = true;
			const height = (box.top + box.height / 2) / innerHeight - 0.5;
			const side = (box.left + box.width / 2 - bounds.left) / bounds.width - 0.5;
			const tilt = isStill ? 0 : height;
			renderer.draw(
				badge,
				(box.left - bounds.left) * density,
				(box.top - bounds.top - top) * density,
				box.width * density,
				{ pitch: tilt * 0.75 - 0.1, yaw: side * 0.3 + (1 - easeOut(arrival)) * -Math.PI },
				tilt * 1.5
			);
		}
		const pen = canvas.getContext('2d')!;
		pen.clearRect(0, 0, width, tall);
		pen.drawImage(image, 0, 0);
		if (isMoving) schedule();
	}
	async function revive() {
		renderer = undefined;
		try {
			renderer = await loadCapRenderer();
			schedule();
		} catch {
			mode = 'plate';
		}
	}
	function schedule() {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	onMount(() => {
		let isGone = false;
		isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const observer = new ResizeObserver(schedule);
		loadCapRenderer().then(
			async (loaded) => {
				// Une frappe par image : la page reste fluide pendant la préparation.
				for (const badge of badges) {
					if (isGone) return;
					loaded.prepare(badge);
					await new Promise(requestAnimationFrame);
				}
				renderer = loaded;
				mode = 'webgl';
				addEventListener('scroll', schedule, { passive: true });
				document.addEventListener('visibilitychange', schedule);
				observer.observe(board);
			},
			() => (mode = 'plate')
		);
		return () => {
			isGone = true;
			cancelAnimationFrame(frame);
			removeEventListener('scroll', schedule);
			document.removeEventListener('visibilitychange', schedule);
			observer.disconnect();
		};
	});
	$effect(() => {
		if (canvas && badges) schedule();
	});
</script>

{#snippet slot(badge: Badge, key: string)}
	<span class="slot" data-slot={badge.id} data-key={key}>{#if mode === 'plate'}<CapPlate face={badge} />{/if}</span>
{/snippet}

<div class="board" data-caps={mode} bind:this={board}>
	{#if mode !== 'plate'}<canvas bind:this={canvas} aria-hidden="true"></canvas>{/if}
	{#if next}
		<button class="next" onclick={() => onselect(next)}>
			{@render slot(next, 'next')}
			<span class="goal">
				<em>La plus proche</em>
				<strong>{next.title}</strong>
				<span>{next.description}</span>
				<span class="bar" aria-hidden="true">
					{#each { length: Math.min(next.goal, 12) }, index (index)}
						<i class={{ filled: index < Math.floor((next.count / next.goal) * Math.min(next.goal, 12)) }}></i>
					{/each}
				</span>
				<span class="count">{next.count} sur {next.goal}</span>
			</span>
		</button>
	{/if}
	<ul aria-label="Capsules">
		{#each badges as badge (badge.id)}
			<li>
				<button onclick={() => onselect(badge)}>
					{@render slot(badge, badge.id)}
					<strong>{badge.title}</strong>
					<span class="state">
						<MetalPips steps={badge.steps} level={badge.level} />
						<span>{badge.metal ? metalNames[badge.metal] : `${badge.count} sur ${badge.goal}`}</span>
					</span>
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.board {
		position: relative;
	}
	canvas {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		pointer-events: none;
	}
	.slot {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 1;
	}
	button {
		color: inherit;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	button:active {
		scale: 0.95;
	}
	/* La plus proche, en grand, seule au milieu de la planche. */
	.next {
		display: grid;
		justify-items: center;
		width: 100%;
		padding: 0 var(--gutter) 34px;
		text-align: center;
	}
	.next .slot {
		width: min(82%, 310px);
		margin-block: -8px -4px;
	}
	.goal {
		display: grid;
		justify-items: center;
		gap: 9px;
		line-height: 1.35;
		text-wrap: balance;
	}
	em {
		font: italic 400 20px/1 var(--font-accent);
		color: var(--text-soft);
	}
	.goal strong {
		font: 400 clamp(38px, 12vw, 50px) / 0.95 var(--font-display);
		letter-spacing: -0.035em;
	}
	.bar {
		display: flex;
		gap: 3px;
		width: min(100%, 290px);
		margin-top: 8px;
	}
	.bar i {
		flex: 1;
		height: 11px;
		background: var(--grey-3);
		transform: skewX(-24deg);
	}
	.bar .filled {
		background: var(--color-ink);
	}
	.count {
		font: 400 26px/1 var(--font-display);
		font-variant-numeric: lining-nums tabular-nums;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		padding-inline: 8px;
	}
	li {
		padding-block: 14px 16px;
		border-top: 1px solid var(--grey-3);
	}
	li button {
		display: grid;
		justify-items: center;
		align-content: start;
		width: 100%;
		height: 100%;
	}
	li strong {
		margin-top: 2px;
		font: 400 18px/1.08 var(--font-display);
		text-wrap: balance;
	}
	.state {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 2px 8px;
		min-height: 22px;
		margin-top: 6px;
		font-size: 13px;
		font-weight: 600;
		color: var(--grey-text);
		font-variant-numeric: tabular-nums;
	}
</style>
