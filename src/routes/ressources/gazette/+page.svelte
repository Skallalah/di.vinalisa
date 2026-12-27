<script lang="ts">
	import BackButton from '#lib/components/BackButton.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import BookletCover from '#lib/components/gazette/BookletCover.svelte';
	import GazetteLogo from '#lib/components/gazette/GazetteLogo.svelte';
	import MagazineCover from '#lib/components/gazette/MagazineCover.svelte';
	import Pile from '#lib/components/gazette/Pile.svelte';
	import { booklets, type Booklet } from '#lib/domain/booklets.ts';
	import { magazines, type Magazine } from '#lib/domain/magazines.ts';
	import { link } from '#lib/paths.ts';
	import type { Snapshot } from './$types';

	let areBookletsOpen = $state(false);
	let areMagazinesOpen = $state(false);
	/** Au retour d'un carnet, sa pile est restée ouverte. */
	export const snapshot: Snapshot<[boolean, boolean]> = {
		capture: () => [areBookletsOpen, areMagazinesOpen],
		restore: (open) => ([areBookletsOpen, areMagazinesOpen] = open)
	};
</script>

<svelte:head><title>La Gazette | Di.Vinalisa</title></svelte:head>

{#snippet booklet(item: Booklet)}
	<a href={link(`/ressources/gazette/${item.number}`)} aria-label="Carnet de dégustation numéro {item.number}, {item.date}"><BookletCover booklet={item} /></a>
{/snippet}
{#snippet magazine(item: Magazine)}
	<a href={link(`/ressources/gazette/numero/${item.number}`)} aria-label="La Gazette numéro {item.number}, {item.date}"><MagazineCover magazine={item} /></a>
{/snippet}

<PageMood universe="gazette" band="gazette">
	<header>
		<BackButton href="/ressources" label="Retour aux ressources" />
		<h1><GazetteLogo /></h1>
	</header>
	<Pile title="Carnets de dégustation" items={booklets} keyOf={({ number }) => number} bind:isOpen={areBookletsOpen} cover={booklet} />
	<Pile title="Numéros de la Gazette" items={magazines} keyOf={({ number }) => number} bind:isOpen={areMagazinesOpen} cover={magazine} />
</PageMood>

<style>
	header {
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 30px;
	}
	header :global(a) {
		margin-left: -10px;
	}
	h1 {
		display: grid;
		justify-content: center;
		margin-top: 14px;
	}
	h1 :global(.logo) {
		font-size: clamp(44px, 14vw, 62px);
	}
	a {
		display: block;
		aspect-ratio: 0.707;
		container-type: inline-size;
		box-shadow: 0 18px 34px -14px #000, 0 0 0 1px rgb(0 0 0 / 0.16);
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	a:active {
		scale: 1.02;
	}
</style>
