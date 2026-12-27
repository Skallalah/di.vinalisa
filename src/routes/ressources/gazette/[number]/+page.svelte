<script lang="ts">
	import BackButton from '#lib/components/BackButton.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import BestBottles from '#lib/components/gazette/BestBottles.svelte';
	import PhotoGallery from '#lib/components/gazette/PhotoGallery.svelte';
	import ServedBottles from '#lib/components/gazette/ServedBottles.svelte';
	import SlantedTitle from '#lib/components/gazette/SlantedTitle.svelte';
	import { wineGroups } from '#lib/domain/booklets.ts';
	import { link } from '#lib/paths.ts';
	import { profileState } from '#lib/state/profile.svelte.ts';
	import { sessionState } from '#lib/state/session.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const { booklet } = $derived(data);
	const groups = $derived(wineGroups(booklet));

	/** Sans serveur, le seul compte que l'app connaisse est celui de ce téléphone. */
	const ownName = $derived(sessionState.current === 'member' ? (profileState.current.name || profileState.current.username).trim().split(/\s+/)[0].toLowerCase() : '');
	const hasAccount = (name: string) => !!ownName && name.toLowerCase() === ownName;
</script>

<svelte:head><title>Dégustation n° {booklet.number} | Di.Vinalisa</title></svelte:head>

<PageMood universe="gazette">
	<header>
		<BackButton href="/ressources/gazette" label="Retour à la Gazette" />
		<SlantedTitle title="Dégustation n° {booklet.number}" date={booklet.date} />
	</header>

	<div class="evening">
		<section class="guests">
			<h2>Participants</h2>
			<ul>
				{#each booklet.participants as name (name)}
					<li>{#if hasAccount(name)}<a href={link('/compte')}>{name}<Icon name="next" size={16} /></a>{:else}{name}{/if}</li>
				{/each}
			</ul>
			<p><b>{booklet.shareEuros} €</b> chacun</p>
		</section>
		<BestBottles {booklet} />
	</div>

	{#each groups as { title, wines }, index (title)}
		<ServedBottles {title} {wines} from={index ? groups[0].wines.length + 1 : 1} />
	{/each}
	<a class="shop" href={link('/ressources/nouveaux-lieux')}><span>Où les retrouver<strong>Julhès Saint-Martin</strong></span><Icon name="next" /></a>

	<section class="gallery">
		<h2>Galerie</h2>
		<PhotoGallery photos={booklet.gallery} label="Photos de la dégustation" />
	</section>
</PageMood>

<style>
	header {
		display: grid;
		gap: 16px;
		padding: calc(14px + env(safe-area-inset-top)) 0 26px;
	}
	header > :global(a) {
		margin-left: calc(var(--gutter) - 10px);
	}
	.evening {
		display: grid;
		grid-template-columns: 46% 1fr;
		gap: 20px;
		padding-right: var(--gutter);
		/* L'ombre au pied de la dernière bouteille dépasse un peu : elle ne doit pas faire défiler la page. */
		overflow-x: clip;
	}
	.guests {
		display: flex;
		flex-direction: column;
		padding: 22px 12px 18px var(--gutter);
		background: #f3f2f1;
		color: #000;
	}
	.guests h2 {
		font: 800 18px/1 var(--font-ui);
	}
	.guests ul {
		margin-top: 12px;
		font: 400 19px/1.5 var(--font-display);
	}
	.guests a {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		text-decoration: underline 1.500px;
		text-underline-offset: 4px;
	}
	.guests p {
		margin-top: auto;
		padding-top: 16px;
	}
	.guests b {
		font: 400 30px/1 var(--font-display);
		font-variant-numeric: lining-nums;
	}
	.shop {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 40px var(--gutter) 0;
		padding-block: 16px;
		border-block: 1px solid var(--rule);
	}
	.shop strong {
		display: block;
		font: 400 26px/1.1 var(--font-display);
		letter-spacing: -0.03em;
	}
	.gallery {
		padding-block: 48px 52px;
	}
	.gallery h2 {
		margin-bottom: 24px;
		font-size: 44px;
		letter-spacing: -0.03em;
		text-align: center;
		text-transform: uppercase;
	}
</style>
