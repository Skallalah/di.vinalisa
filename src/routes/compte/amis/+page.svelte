<script lang="ts">
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import FriendFinder from '#lib/components/friends/FriendFinder.svelte';
</script>

<svelte:head><title>Mes amis | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<PlainHeader title="Mes amis" lead="Fictifs, pour la démonstration" back="/compte" backLabel="Mon compte" isIndex />
	<FriendFinder />
</PageMood>
