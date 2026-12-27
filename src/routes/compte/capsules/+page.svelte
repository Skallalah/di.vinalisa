<script lang="ts">
	import { page } from '$app/state';
	import CapBoard from '#lib/components/CapBoard.svelte';
	import CapSheet from '#lib/components/CapSheet.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { computeBadges, findNextBadge, findRegions } from '#lib/domain/badges.ts';
	import { regionNames } from '#lib/domain/regions.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';
	import { notebookState } from '#lib/state/notebook.svelte.ts';

	/** Toutes les capsules. `?capsule=` : celle qu'on vient de toucher, déjà ouverte. */
	const { wines, notes } = $derived(notebookState);
	const badges = $derived(computeBadges(wines, notes, eveningHistory.results));
	const earned = $derived(badges.filter(({ metal }) => metal).length);
	const missing = $derived(regionNames.filter((name) => !findRegions(wines).has(name)));
	let openId = $state(page.url.searchParams.get('capsule'));
	const opened = $derived(badges.find(({ id }) => id === openId));
</script>

<svelte:head><title>Mes capsules | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlainHeader title="Mes capsules" lead="{earned} sur {badges.length}" back="/compte" backLabel="Mon compte" isIndex />
	<CapBoard {badges} next={findNextBadge(badges)} onselect={({ id }) => (openId = id)} />
</PageMood>

{#if opened}
	<CapSheet badge={opened} missing={opened.id === 'regions' ? missing : []} onclose={() => (openId = null)} />
{/if}
