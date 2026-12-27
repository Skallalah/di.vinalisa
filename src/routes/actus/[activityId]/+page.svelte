<script lang="ts" module>
	/** Vrai quand on vient du fil : le bouton retour y ramène au même endroit. */
	let cameFromFeed = false;
</script>

<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import WineShelf from '#lib/components/guide/WineShelf.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { findActivity } from '#lib/domain/activity.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';

	const activity = $derived(findActivity(page.params.activityId ?? ''));
	const wines = $derived(
		(activity?.kind === 'evening' ? activity.wineIds : activity?.wineId ? [activity.wineId] : []).flatMap(
			(id) => findWine(id) ?? []
		)
	);
	const people = $derived(activity && activity.kind !== 'bottle' ? [activity.friend, ...activity.guests] : []);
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
		<a class="button" href="/actus">Voir les actus</a>
	</div>
{:else}
	<article data-band={activity.id}>
		<!-- Posé sur un petit parallélogramme noir : lisible sur une photo comme sur la page. -->
		<a class="icon-button back" href="/actus" aria-label="Retour aux actus" onclick={goBack}><Icon name="back" /></a>

		{#if activity.kind === 'bottle'}
			<div class="plate black">
				<div class="bottle"><BottleStage wine={wines[0]} /></div>
				<p class="rating"><b>{activity.rating}</b> sur 5</p>
			</div>
			<div class="story">
				<div class="who">
					<Avatar name={activity.friend} size={54} />
					<p><strong>{activity.friend}</strong> a goûté</p>
				</div>
				<h1>{wines[0].title}</h1>
				<time datetime={activity.date}>{formatDay(activity.date)}</time>
				<blockquote>{activity.comment}</blockquote>
				<a class="button" href="/collection/{wines[0].id}">Voir la bouteille</a>
			</div>
		{:else}
			<div class="album">
				<ul
					class="photos"
					aria-label="Photos"
					onscroll={({ currentTarget: list }) => (shownPhoto = Math.round(list.scrollLeft / list.clientWidth))}
				>
					{#each activity.photos as photo (photo.path)}
						<li>
							<img src={photo.path} alt={photo.description} />
							{#if photo.credit}<small>Photo : {photo.credit}</small>{/if}
						</li>
					{/each}
				</ul>
				<div class="heading black">
					<div class="dots" aria-hidden="true">
						{#each activity.photos as photo, at (photo.path)}<i class={{ on: at === shownPhoto }}></i>{/each}
					</div>
					<p>
						<strong>{activity.friend}</strong>
						{activity.kind === 'evening' ? 'a reçu' : 'a visité'}, <time datetime={activity.date}>{formatDay(activity.date)}</time>
					</p>
					<h1>{activity.kind === 'evening' ? activity.title : activity.name}</h1>
				</div>
			</div>
			<div class="details">
				{#if activity.kind === 'place'}
					<div class="verdict">
						<p class="kind">{activity.placeType}, {activity.city}</p>
						<p class="rating"><b>{activity.rating}</b> sur 5</p>
					</div>
				{/if}
				<blockquote>{activity.comment}</blockquote>
				<h2>{activity.kind === 'evening' ? 'Autour de la table' : 'Sur place'}</h2>
				<ul class="people">
					{#each people as person, at (person)}
						<li>
							<Avatar name={person} size={68} />
							<strong>{person}</strong>
							{#if at === 0 && activity.kind === 'evening'}<span>reçoit</span>{/if}
						</li>
					{/each}
				</ul>
				{#if wines.length}
					<h2>{wines.length > 1 ? 'Les bouteilles ouvertes' : 'Dans le verre'}</h2>
					<div class="shelving">
						<WineShelf {wines} label={wines.length > 1 ? 'Les bouteilles ouvertes' : 'Dans le verre'} />
					</div>
				{/if}
			</div>
		{/if}
	</article>
{/if}

<style>
	article {
		position: relative;
		min-height: calc(100svh - var(--tab-bar-height));
		margin-bottom: calc(-1 * (var(--bottom-height) - var(--tab-bar-height)));
		padding-bottom: calc(var(--bottom-height) - var(--tab-bar-height));
		overflow: clip;
		background: #fff;
		color: #000;
	}
	.back {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		left: 10px;
		z-index: 3;
		isolation: isolate;
		width: 54px;
		color: #fff;
	}
	.back::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: #000;
		clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
	}
	h1 {
		font-size: clamp(46px, 14vw, 66px);
		line-height: 0.92;
		letter-spacing: -0.045em;
		overflow-wrap: break-word;
	}
	blockquote {
		padding-block: 22px;
		border-block: 1px solid var(--grey-3);
		font: italic 400 29px/1.2 var(--font-accent);
		color: var(--accent-text);
		text-wrap: pretty;
	}
	.rating {
		font: italic 400 22px/1 var(--font-accent);
		white-space: nowrap;
	}
	.rating b {
		font: 400 96px/0.7 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}

	/* La planche de la bouteille : noire, coupée en biais, le chiffre aussi grand qu'elle le permet. */
	.plate {
		position: relative;
		height: clamp(400px, 66svh, 580px);
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 36px), 0 100%);
	}
	.plate .bottle {
		position: absolute;
		top: calc(46px + env(safe-area-inset-top));
		bottom: 34px;
		left: 17%;
		animation: stand var(--motion-slow) var(--motion-ease-out) both;
	}
	.plate .rating {
		position: absolute;
		right: var(--gutter);
		bottom: 66px;
	}
	.plate .rating b {
		display: block;
		font-size: 200px;
		line-height: 0.72;
		margin-bottom: 14px;
	}
	.plate .rating {
		text-align: right;
	}
	.story {
		display: grid;
		justify-items: start;
		gap: 18px;
		padding: 26px var(--gutter) 46px;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.story h1 {
		font-size: clamp(56px, 18vw, 84px);
	}
	.story time {
		font: italic 800 14px/1 var(--font-ui);
		text-transform: uppercase;
	}
	.story blockquote {
		justify-self: stretch;
	}

	/* L'album : la photo nette plein cadre, le titre dans un bloc noir qui mord dessus. */
	.photos {
		display: flex;
		height: clamp(360px, 56svh, 520px);
		overflow: auto hidden;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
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
	small {
		position: absolute;
		top: calc(12px + env(safe-area-inset-top));
		right: 0;
		max-width: calc(100% - 84px);
		padding: 4px 10px;
		background: #000;
		color: #fff;
		font-size: 12px;
	}
	.heading {
		position: relative;
		margin-top: -64px;
		padding: 46px var(--gutter) 48px;
		clip-path: polygon(0 0, 100% 34px, 100% calc(100% - 26px), 0 100%);
		pointer-events: none;
	}
	.heading h1 {
		margin-top: 14px;
	}
	.dots {
		display: flex;
		gap: 6px;
		margin-bottom: 16px;
	}
	.dots i {
		width: 14px;
		height: 5px;
		background: #5c5a58;
		transform: skewX(-24deg);
		transition: width var(--motion-base) var(--motion-spring);
	}
	.dots .on {
		width: 34px;
		background: #fff;
	}
	.details {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 22px;
		padding: 14px var(--gutter) 46px;
	}
	.verdict {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}
	.kind {
		font-weight: 800;
		line-height: 1.2;
	}
	h2 {
		margin-top: 14px;
		font-size: 34px;
		letter-spacing: -0.03em;
	}
	.people {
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
	.people strong {
		margin-top: 6px;
	}
	/* Le filet sur lequel les bouteilles sont posées. */
	.shelving :global(li a > div) {
		justify-self: stretch;
		display: flex;
		justify-content: center;
		margin-inline: -6px;
		border-bottom: 1px solid #000;
	}
	.missing {
		display: grid;
		place-content: center;
		justify-items: start;
		gap: 22px;
		min-height: 80svh;
		padding-inline: var(--gutter);
	}
	.plate .bottle {
		transform-origin: 50% 100%;
	}
	@keyframes stand {
		from {
			opacity: 0;
			transform: translateY(50px) rotate(5deg);
		}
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
