<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import PlainHeader from '#lib/components/PlainHeader.svelte';
	import { formatDay } from '#lib/domain/format.ts';
	import { friends } from '#lib/domain/friends.ts';
	import { link } from '#lib/paths.ts';
</script>

<svelte:head><title>Mes amis | Di.Vinalisa</title></svelte:head>

<PageMood universe="share">
	<PlainHeader title="Mes amis" lead="Fictifs, pour la démonstration" back="/compte" backLabel="Mon compte" isIndex />
	<ul>
		{#each friends as { slug, name, activities, wines } (slug)}
			<li>
				<a href={link(`/compte/amis/${slug}`)}>
					<Avatar {name} size={58} />
					<span><strong>{name}</strong><span>{wines.length} vins, dernière actu le {formatDay(activities[0].date)}</span></span>
					<Icon name="next" size={22} />
				</a>
			</li>
		{/each}
	</ul>
</PageMood>

<style>
	ul {
		padding: 0 var(--gutter) 40px;
	}
	li {
		border-top: 1px solid var(--rule);
	}
	a {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 16px;
		padding-block: 14px;
	}
	strong {
		display: block;
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	span span {
		font-weight: 600;
		font-size: 15px;
		color: var(--text-soft);
	}
</style>
