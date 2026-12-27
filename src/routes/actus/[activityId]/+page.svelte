<script lang="ts" module>
	/** Vrai quand on vient du fil : le bouton retour y ramène au même endroit. */
	let cameFromFeed = false;
</script>

<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import AddFriendButton from '#lib/components/friends/AddFriendButton.svelte';
	import { actionOf, findActivity, peopleAt } from '#lib/domain/activity.ts';
	import { personSlug } from '#lib/domain/friends.ts';
	import { friendsState } from '#lib/state/friends.svelte.ts';
	import { describeWine, formatDay } from '#lib/domain/format.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import { link } from '#lib/paths.ts';

	const activity = $derived(findActivity(page.params.activityId ?? ''));
	const wines = $derived(
		(activity?.kind === 'evening' ? activity.wineIds : activity?.wineId ? [activity.wineId] : []).flatMap(
			(id) => findWine(id) ?? []
		)
	);
	const people = $derived(activity && activity.kind !== 'bottle' ? peopleAt(activity) : []);
	let shownPhoto = $state(0);

	afterNavigate(({ from, type }) => {
		if (type !== 'popstate') cameFromFeed = from?.route.id === '/actus';
	});
	function goBack(event: MouseEvent) {
		if (!cameFromFeed) return;
		event.preventDefault();
		history.back();
	}
</script>

<svelte:head><title>{activity ? `${activity.friend}, ${formatDay(activity.date)}` : 'Actu introuvable'} | Di.Vinalisa</title></svelte:head>

{#if !activity}
	<div class="missing">
		<h1>Actu introuvable</h1>
		<a class="action" href={link('/actus')}>Voir les actus</a>
	</div>
{:else}
	<PageMood universe="share" band={activity.id}>
	<article>
		<a class="back" href={link('/actus')} aria-label="Retour aux actus" onclick={goBack}><Icon name="back" /></a>

		{#if activity.kind === 'bottle'}
			<div class="tasting">
				<div class="bottle"><BottleStage wine={wines[0]} /></div>
				<div class="story">
					<Avatar name={activity.friend} size={54} />
					<p>{@render person(activity.friend)} {actionOf(activity)}</p>
					<h1>{wines[0].title}</h1>
					<blockquote>{activity.comment}</blockquote>
					<p class="rating"><b>{activity.rating}</b> sur 5</p>
					<time datetime={activity.date}>{formatDay(activity.date)}</time>
				</div>
			</div>
			<div class="after"><a class="action" href={link(`/collection/${wines[0].id}`)}>Voir la bouteille</a></div>
		{:else}
			<div class="album">
				<ul
					class="photos"
					aria-label="Photos"
					onscroll={({ currentTarget: list }) => (shownPhoto = Math.round(list.scrollLeft / list.clientWidth))}
				>
					{#each activity.photos as photo (photo.path)}
						<li>
							<img src={link(photo.path)} alt={photo.description} />
							{#if photo.credit}<small>Photo : {photo.credit}</small>{/if}
						</li>
					{/each}
				</ul>
				<div class="dots" aria-hidden="true">
					{#each activity.photos as photo, at (photo.path)}<i class={{ on: at === shownPhoto }}></i>{/each}
				</div>
				<div class="heading">
					<p>
						{@render person(activity.friend)}
						{actionOf(activity)}, <time datetime={activity.date}>{formatDay(activity.date)}</time>
					</p>
					<h1>{activity.kind === 'evening' ? activity.title : activity.name}</h1>
				</div>
			</div>
			<div class="details">
				{#if activity.kind === 'place'}
					<p class="kind">{activity.placeType}, {activity.city}</p>
					<p class="rating"><b>{activity.rating}</b> sur 5</p>
				{/if}
				<blockquote>{activity.comment}</blockquote>
				<h2>{activity.kind === 'evening' ? 'Autour de la table' : 'Sur place'}</h2>
				<ul class="people" aria-label="Personnes présentes">
					{#each people as name, at (name)}
						<li>
							<a href={link(`/compte/amis/${personSlug(name)}`)}>
								<Avatar {name} size={68} />
								<strong>{name}</strong>
							</a>
							{#if at === 0 && activity.kind === 'evening'}<span>organise</span>{/if}
							{#if !friendsState.has(personSlug(name))}<AddFriendButton person={{ name, slug: personSlug(name) }} />{/if}
						</li>
					{/each}
				</ul>
				{#if wines.length}
					<h2>{wines.length > 1 ? 'Les bouteilles ouvertes' : 'Dans le verre'}</h2>
					<ul class="shelf">
						{#each wines as wine (wine.id)}
							<li>
								<a href={link(`/collection/${wine.id}`)} aria-label="{wine.title}, {describeWine(wine)}">
									<div class="standing"><BottleStage {wine} /></div>
									<strong>{wine.title}</strong>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</article>
	</PageMood>
{/if}

{#snippet person(name: string)}<a class="person" href={link(`/compte/amis/${personSlug(name)}`)}>{name}</a>{/snippet}

<style>
	/* Le nom mène à la personne, où on l'ajoute en ami. */
	.person {
		font-weight: 800;
		text-decoration: underline 1px;
		text-underline-offset: 3px;
	}
	article {
		position: relative;
		overflow: clip;
	}
	.back {
		position: absolute;
		top: calc(14px + env(safe-area-inset-top));
		left: 12px;
		z-index: 3;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
	}
	h1 {
		color: var(--title);
		font-size: clamp(46px, 14vw, 66px);
		line-height: 0.92;
		letter-spacing: -0.045em;
	}
	blockquote {
		font: italic 400 25px/1.22 var(--font-accent);
		text-wrap: pretty;
	}
	.rating {
		font: italic 400 20px/1 var(--font-accent);
	}
	.rating b {
		color: var(--accent);
		font: 400 76px/0.7 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	time {
		font-weight: 700;
	}
	.tasting {
		position: relative;
		display: grid;
		grid-template-columns: 42% 1fr;
		align-items: center;
		gap: 10px;
		min-height: calc(100svh - var(--tab-bar-height) - 110px);
		padding: calc(70px + env(safe-area-inset-top)) var(--gutter) 10px 0;
	}
	.bottle {
		height: min(62svh, 560px);
		margin-left: -8px;
		justify-self: center;
	}
	.story {
		display: grid;
		justify-items: start;
		gap: 16px;
		min-width: 0;
	}
	.story h1 {
		font-size: clamp(42px, 12.500vw, 62px);
	}
	.story .rating {
		margin-top: 14px;
	}
	.story p:first-of-type {
		margin-bottom: -10px;
	}
	.after {
		position: relative;
		display: grid;
		place-items: center;
		padding-bottom: 40px;
	}
	.action {
		padding: 14px 26px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
	.album {
		position: relative;
		height: 58svh;
		min-height: 380px;
	}
	.photos {
		display: flex;
		height: 100%;
		overflow: auto hidden;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 34px), 0 100%);
	}
	.photos li {
		position: relative;
		flex: 0 0 100%;
		overflow: hidden;
		scroll-snap-align: center;
		view-timeline: --photo inline;
	}
	.photos img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.photos li::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(rgb(0 0 0 / 0.3), transparent 28%, transparent 40%, rgb(0 0 0 / 0.86) 92%);
	}
	small {
		color: #fff;
		position: absolute;
		z-index: 1;
		top: calc(26px + env(safe-area-inset-top));
		right: 16px;
		font-size: 12px;
		text-shadow: 0 1px 4px #000;
	}
	.heading {
		--title: #fff;
		color: #fff;
		position: absolute;
		inset: auto var(--gutter) 58px;
		pointer-events: none;
	}
	.heading h1 {
		margin-top: 8px;
	}
	.dots {
		position: absolute;
		left: var(--gutter);
		bottom: 40px;
		display: flex;
		gap: 6px;
	}
	.dots i {
		width: 7px;
		height: 7px;
		border-radius: 4px;
		background: rgb(255 255 255 / 0.5);
		transition: width var(--motion-base) var(--motion-spring);
	}
	.dots .on {
		width: 24px;
		background: #fff;
	}
	.details {
		position: relative;
		display: grid;
		gap: 20px;
		padding: 18px var(--gutter) 46px;
	}
	.kind {
		font-weight: 700;
	}
	h2 {
		margin-top: 12px;
		font-size: 32px;
		letter-spacing: -0.025em;
	}
	.people,
	.shelf {
		display: flex;
		gap: 18px;
		margin-inline: calc(-1 * var(--gutter));
		padding: 3px var(--gutter);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.people li {
		display: grid;
		flex: none;
		justify-items: center;
		align-content: start;
		gap: 2px;
		font-size: 14px;
	}
	.people li > a {
		display: grid;
		justify-items: center;
		gap: 8px;
	}
	.people strong {
		margin-top: 6px;
	}
	.shelf {
		gap: 0;
		padding-bottom: 6px;
	}
	.shelf li {
		flex: 0 0 34%;
		view-timeline: --bottle-light inline;
	}
	.shelf a {
		display: grid;
		justify-items: center;
		gap: 16px;
		text-align: center;
	}
	.standing {
		height: 230px;
	}
	.shelf strong {
		font: 400 19px/1.1 var(--font-display);
	}
	.missing {
		display: grid;
		place-content: center;
		justify-items: start;
		gap: 22px;
		min-height: 80svh;
		padding-inline: var(--gutter);
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.photos img {
				animation: slide linear both;
				animation-timeline: --photo;
			}
		}
	}
	@keyframes slide {
		from {
			transform: translateX(-26%) scale(1.1);
		}
		to {
			transform: translateX(26%) scale(1.1);
		}
	}
</style>
