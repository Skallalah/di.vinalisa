<script lang="ts" module>
	/** On revient à la collection sur la dernière bouteille regardée. */
	let lastCenteredIndex = 0;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { describeWine } from '#lib/domain/format.ts';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { tastedWines } from '#lib/domain/tasted-wines.ts';

	/* Provisoire : la tâche 7 montre toute la collection. */
	const shownWines = tastedWines.filter((wine) => wine.imagePath);
	let centeredIndex = $state(lastCenteredIndex);
	const mood = $derived(wineMoods[shownWines[centeredIndex].type]);

	let shelf: HTMLUListElement;

	onMount(() => {
		shelf.children[lastCenteredIndex].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
	});

	function trackCenter() {
		const middle = shelf.scrollLeft + shelf.clientWidth / 2;
		const distances = [...shelf.children].map((child) => {
			const { offsetLeft, offsetWidth } = child as HTMLElement;
			return Math.abs(offsetLeft + offsetWidth / 2 - middle);
		});
		centeredIndex = lastCenteredIndex = distances.indexOf(Math.min(...distances));
	}
</script>

<svelte:head><title>Collection | Di.Vinalisa</title></svelte:head>

<div class="screen" style:color={mood.textColor}>
	<LivingGradient palette={mood.palette} />
	<header>
		<BrandTitle main="Ma collection" sub="quatre vins pour essayer" />
	</header>
	<ul bind:this={shelf} onscroll={trackCenter} aria-label="Mes bouteilles">
		{#each shownWines as wine, index (wine.id)}
			<li>
				<a
					href="/collection/{wine.id}"
					aria-labelledby="wine-{wine.id}"
					style:color={wineMoods[wine.type].textColor}
				>
					<div class="bottle"><BottleStage {wine} /></div>
					<div class={['caption', { centered: index === centeredIndex }]}>
						<h2 id="wine-{wine.id}">{wine.title}</h2>
						<p>{describeWine(wine)}</p>
					</div>
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		/* Le fond passe derrière le bandeau de reprise, le contenu s'arrête au-dessus. */
		--banner-room: calc(var(--bottom-height) - var(--tab-bar-height));
		height: calc(100svh - var(--tab-bar-height));
		margin-bottom: calc(-1 * var(--banner-room));
		padding-bottom: var(--banner-room);
		overflow: hidden;
		transition: color var(--motion-slow);
	}
	header {
		position: relative;
		padding: calc(30px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	ul {
		position: relative;
		flex: 1;
		min-height: 0;
		display: flex;
		overflow: auto hidden;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding-inline: 21%;
	}
	li {
		flex: 0 0 100%;
		scroll-snap-align: center;
		view-timeline: --bottle-light inline;
	}
	a {
		display: flex;
		flex-direction: column;
		align-items: center;
		height: 100%;
		padding: 26px 0 40px;
	}
	.bottle {
		flex: 1;
		min-height: 0;
		transform-origin: 50% 100%;
	}
	.caption {
		margin-top: 26px;
		text-align: center;
		opacity: 0;
		transition: opacity var(--motion-base);
	}
	.caption.centered {
		opacity: 1;
	}
	h2 {
		font-size: 44px;
		line-height: 1;
		letter-spacing: -0.03em;
		white-space: nowrap;
	}
	p {
		margin-top: 6px;
		font-weight: 600;
		white-space: nowrap;
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bottle {
				animation: approach linear both;
				animation-timeline: --bottle-light;
			}
		}
	}
	@keyframes approach {
		0% {
			transform: translateX(-34%) scale(0.62) rotate(5deg);
		}
		50% {
			transform: none;
		}
		100% {
			transform: translateX(34%) scale(0.62) rotate(-5deg);
		}
	}
</style>
