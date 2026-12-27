<script lang="ts">
	import { page } from '$app/state';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import NoteSheet from '#lib/components/NoteSheet.svelte';
	import WineFacts from '#lib/components/WineFacts.svelte';
	import { notebookState } from '#lib/state/notebook.svelte.ts';
	import { describeWine } from '#lib/domain/format.ts';

	const wine = $derived(notebookState.findWine(page.params.wineId ?? ''));
	const note = $derived(notebookState.findNote(page.params.wineId ?? ''));
</script>

<svelte:head><title>{wine?.title ?? 'Bouteille introuvable'} | Di.Vinalisa</title></svelte:head>

{#if note}
	<NoteSheet {note} />
{:else if wine}
	<article>
		<div class="scene">
			<div class="stage black">
				<a class="icon-button back" href="/collection" aria-label="Retour à la collection"><Icon name="back" /></a>
				<header>
					<h1 style:--letters={wine.title.length}>{wine.title}</h1>
					<p>{describeWine(wine)}</p>
				</header>
				<div class="bottle"><BottleStage {wine} /></div>
				<div class="facts"><WineFacts {wine} /></div>
			</div>
		</div>
		<section>
			<h2>Goûté en soirée</h2>
			<p>Servi à la dégustation Di.Vinalisa n<span class="ordinal">°</span>&nbsp;{wine.session}.</p>
			<a class="button" href="/deguster">Noter un vin</a>
		</section>
	</article>
{:else}
	<div class="missing">
		<h1>Bouteille introuvable</h1>
		<p>Ce vin n’est pas dans ta collection.</p>
		<a class="button" href="/collection">Voir ma collection</a>
	</div>
{/if}

<style>
	article {
		background: #fff;
		color: #000;
	}
	/* La planche noire d'un carnet : la bouteille, immense. */
	.stage {
		position: relative;
		overflow: clip;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		padding: calc(64px + env(safe-area-inset-top)) var(--gutter) 56px;
	}
	.back {
		position: absolute;
		top: calc(10px + env(safe-area-inset-top));
		left: 10px;
		z-index: 3;
	}
	header {
		position: relative;
		justify-self: stretch;
		padding-inline: var(--gutter);
	}
	h1 {
		font-size: min(calc(min(100vw, var(--page-width)) * 1.5 / var(--letters)), 124px);
		line-height: 0.9;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	header p {
		margin-top: 8px;
		font: italic 400 22px/1.2 var(--font-accent);
		color: var(--text-soft);
	}
	.bottle {
		position: relative;
		height: 62svh;
		margin-block: 24px 44px;
	}
	.facts {
		position: relative;
		width: 100%;
	}
	section {
		position: relative;
		display: grid;
		justify-items: start;
		gap: 14px;
		padding: 54px var(--gutter) 90px;
	}
	h2 {
		font: italic 800 34px/1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	section p {
		font: italic 400 22px/1.25 var(--font-accent);
	}
	/* Le « ° » de la police d’accent est presque invisible : celui du texte courant se lit. */
	.ordinal {
		font-family: var(--font-ui);
	}
	.button {
		margin-top: 10px;
	}
	.missing {
		display: grid;
		justify-items: start;
		align-content: center;
		gap: 12px;
		min-height: 80svh;
		padding-inline: var(--gutter);
	}
	.missing h1 {
		font-size: 44px;
		white-space: normal;
	}

	/* Trois temps liés au scroll : la bouteille seule, son identité, puis le carnet. */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.scene {
				height: 330svh;
				view-timeline: --bottle-light block;
			}
			.stage {
				position: sticky;
				top: 0;
				height: 100svh;
				padding: 0;
				display: block;
				container-type: size;
			}
			header {
				position: absolute;
				transform-origin: 20% 50%;
				padding-inline: var(--gutter);
				inset: calc(56px + env(safe-area-inset-top)) 0 auto;
				animation: leave linear both;
				animation-timeline: --bottle-light;
				animation-range: contain 0% contain 26%;
			}
			.bottle {
				position: absolute;
				bottom: calc(var(--bottom-height) + 40px);
				left: 50%;
				height: calc(100svh - var(--bottom-height) - env(safe-area-inset-top) - 244px);
				margin: 0;
				transform: translateX(-50%);
				transform-origin: 50% 78%;
				animation: step-aside ease-in-out both;
				animation-timeline: --bottle-light;
				animation-range: contain 4% contain 62%;
			}
			.facts {
				position: absolute;
				top: calc(64px + env(safe-area-inset-top));
				bottom: calc(var(--bottom-height) + 40px);
				left: 48%;
				right: 14px;
				width: auto;
			}
			.facts > :global(dl) {
				height: 100%;
				gap: 0;
				align-content: space-evenly;
			}
			.facts :global(dl > div) {
				animation: reveal linear both;
				animation-timeline: --bottle-light;
				animation-range: contain calc(30% + var(--index) * 7%) contain calc(39% + var(--index) * 7%);
			}
		}
	}
	@keyframes leave {
		to {
			opacity: 0;
			transform: translateY(-60px) scale(1.25);
		}
	}
	@keyframes step-aside {
		from {
			transform: translateX(-50%);
		}
		to {
			transform: translateX(calc(-50% - 34cqw)) scale(1.42) rotate(-3deg);
		}
	}
	@keyframes reveal {
		from {
			opacity: 0;
			transform: translateX(40px);
		}
	}
</style>
