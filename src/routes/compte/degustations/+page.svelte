<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import TastingRow from '#lib/components/account/TastingRow.svelte';
	import { findTastings } from '#lib/domain/profile.ts';
	import { eveningHistory } from '#lib/state/evening-history.svelte.ts';

	const tastings = $derived(findTastings(eveningHistory.results));
</script>

<svelte:head><title>Mes dégustations | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlainHeader title="Mes dégustations" back="/compte" backLabel="Mon compte" isIndex />
	<ul>
		{#each tastings as tasting (tasting.id)}<li><TastingRow {tasting} height={150} /></li>{/each}
	</ul>
</PageMood>

<style>
	ul {
		display: grid;
		gap: 44px;
		padding: 0 var(--gutter) 48px;
	}
</style>
