<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import BackButton from '#lib/components/BackButton.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AddFriendButton from '#lib/components/friends/AddFriendButton.svelte';
	import { actionOf, type Activity } from '#lib/domain/activity.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import type { PageProps } from './$types';
	import { link } from '#lib/paths.ts';

	/** Une personne, à ajouter ou déjà amie : ce qu'on a goûté tous les deux, et ses dernières actus. */
	let { data }: PageProps = $props();
	const friend = $derived(data.friend);

	const titleOf = (activity: Activity) =>
		activity.kind === 'bottle' ? findWine(activity.wineId)?.title : activity.kind === 'evening' ? activity.title : activity.name;
	const roleIn = (activity: Activity) => {
		if (activity.kind === 'place' && activity.friend !== friend.name) return `Avec ${activity.friend}`;
		const action = actionOf(activity, friend.name);
		return action.charAt(0).toUpperCase() + action.slice(1);
	};
</script>

<svelte:head><title>{friend.name} | Di.Vinalisa</title></svelte:head>

<PageMood universe="account">
	<header>
		<BackButton href="/compte/amis" label="Mes amis" />
		<Avatar name={friend.name} size={104} />
		<h1>{friend.name}</h1>
		<AddFriendButton person={friend} />
	</header>
	<section>
		<h2>Vous avez goûté tous les deux</h2>
		<ul class="shelf">
			{#each friend.wines as wine (wine.id)}
				<li><a href={link(`/collection/${wine.id}`)}><i><BottleStage {wine} /></i><span>{wine.title}</span></a></li>
			{/each}
		</ul>
	</section>
	<section>
		<h2>Ses actus</h2>
		<ul class="news">
			{#each friend.activities as activity (activity.id)}
				<li>
					<a href={link(`/actus/${activity.id}`)}>
						<span>{roleIn(activity)}, {formatDay(activity.date)}</span>
						<strong>{titleOf(activity)}</strong>
						<Icon name="next" size={22} />
					</a>
				</li>
			{/each}
		</ul>
	</section>
</PageMood>

<style>
	header {
		display: grid;
		justify-items: center;
		gap: 16px;
		padding: calc(14px + env(safe-area-inset-top)) var(--gutter) 0;
	}
	header :global(a) {
		justify-self: start;
		margin: 0 0 -34px -10px;
	}
	h1 {
		font-size: 46px;
		letter-spacing: -0.045em;
		color: var(--title);
	}
	section {
		padding-top: 38px;
	}
	h2 {
		padding-inline: var(--gutter);
		font-size: 28px;
		letter-spacing: -0.03em;
	}
	.shelf {
		display: flex;
		gap: 22px;
		padding: 20px var(--gutter) 6px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.shelf a {
		display: grid;
		justify-items: center;
		gap: 14px;
		width: 84px;
		text-align: center;
		font: 400 17px/1.05 var(--font-display);
	}
	.shelf i {
		height: 172px;
	}
	.news {
		padding: 12px var(--gutter) 40px;
	}
	.news li {
		border-top: 1px solid var(--rule);
	}
	.news a {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		padding-block: 14px;
	}
	.news span {
		font-size: 15px;
		font-weight: 600;
		color: var(--text-soft);
	}
	strong {
		grid-row: 2;
		font: 400 27px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	.news a :global(svg) {
		grid-area: 1 / 2 / 3 / 3;
		color: var(--accent);
	}
</style>
