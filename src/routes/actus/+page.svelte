<script lang="ts">
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { wineMoods } from '#lib/design/palettes.ts';
	import { activities } from '#lib/domain/activity.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	const entries = activities.flatMap((activity) => {
		const wine = notebookState.findWine(activity.wineId);
		return wine ? [{ ...activity, wine, mood: wineMoods[wine.type] }] : [];
	});
</script>

<svelte:head><title>Mes actus | Di.Vinalisa</title></svelte:head>

<header>
	<BrandTitle main="Les actus" sub="de mes amis" />
	<a href="/compte" aria-label="Mon compte"><Icon name="profile" /></a>
	<p>Amis fictifs, pour la démonstration</p>
</header>
<ol>
	{#each entries as { id, wine, mood, friend, action, date, comment, rating }, index (id)}
		<li class={{ mirrored: index % 2 }} style:color={mood.textColor}>
			<LivingGradient palette={mood.palette} />
			<a href="/collection/{wine.id}">
				<div class="bottle"><BottleStage {wine} /></div>
				<div class="story">
					<p class="who"><strong>{friend}</strong> {action}</p>
					<h2>{wine.title}</h2>
					<blockquote>{comment}</blockquote>
					<p class="when">
						<time datetime={date}>{formatDay(date)}</time>{#if rating}<span>{rating} sur 5</span>{/if}
					</p>
				</div>
			</a>
		</li>
	{/each}
</ol>

<style>
	header {
		position: relative;
		padding: calc(30px + env(safe-area-inset-top)) var(--gutter) 50px;
		color: #fff;
		background:
			radial-gradient(70% 90% at 95% 0%, var(--color-terracotta), transparent),
			radial-gradient(60% 80% at 0% 100%, var(--color-brown), transparent), var(--color-wine);
	}
	header a {
		position: absolute;
		top: calc(28px + env(safe-area-inset-top));
		right: 16px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: rgb(0 0 0 / 0.28);
	}
	header p {
		margin-top: 12px;
		font-size: 14px;
		font-weight: 600;
	}
	/* Les bandeaux inclinés de la charte : chaque actu recouvre un peu la précédente. */
	li {
		position: relative;
		margin-top: -28px;
		overflow: clip;
		clip-path: polygon(0 28px, 100% 0, 100% 100%, 0 100%);
		view-timeline: --bottle-light block;
	}
	li.mirrored {
		clip-path: polygon(0 0, 100% 28px, 100% 100%, 0 100%);
	}
	li > a {
		position: relative;
		display: grid;
		grid-template-columns: 38% 1fr;
		align-items: center;
		height: 440px;
		padding: 56px var(--gutter) 60px 0;
	}
	.mirrored > a {
		grid-template-columns: 1fr 38%;
		padding: 56px 0 60px var(--gutter);
	}
	.mirrored .bottle {
		order: 1;
	}
	.bottle {
		height: 324px;
		justify-self: center;
	}
	.who {
		font-size: 15px;
	}
	h2 {
		margin: 4px 0 14px;
		font-size: clamp(38px, 11.500vw, 52px);
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	blockquote {
		font: italic 400 21px/1.25 var(--font-accent);
		text-wrap: pretty;
	}
	.when {
		display: flex;
		gap: 16px;
		margin-top: 16px;
		font-size: 14px;
		font-weight: 700;
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bottle {
				animation: sway linear both;
				animation-timeline: --bottle-light;
			}
		}
	}
	@keyframes sway {
		from {
			transform: translateY(46px) rotate(4deg);
		}
		to {
			transform: translateY(-46px) rotate(-4deg);
		}
	}
</style>
