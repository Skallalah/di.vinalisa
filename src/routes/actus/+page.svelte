<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { eveningMood, wineMoods } from '#lib/design/palettes.ts';
	import { activities } from '#lib/domain/activity.ts';
	import { describeGuests, formatDay } from '#lib/domain/format.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';

	const entries = activities.map((activity) => ({
		activity,
		wine: activity.kind === 'bottle' ? findWine(activity.wineId) : undefined
	}));
</script>

<svelte:head><title>Mes actus | Di.Vinalisa</title></svelte:head>

<header>
	<BrandTitle main="Les actus" sub="de mes amis" />
	<a href="/compte" aria-label="Mon compte"><Icon name="profile" /></a>
	<p>Amis, soirées et lieux fictifs, pour la démonstration</p>
</header>
<ol>
	{#each entries as { activity, wine }, index (activity.id)}
		<li
			class={{ place: activity.kind === 'place', mirrored: index % 2 }}
			style:color={wine ? wineMoods[wine.type].textColor : '#fff'}
			data-band={activity.id}
		>
			{#if activity.kind === 'place'}
				<img class="scenery" src={activity.photos[0].path} alt="" decoding="async" />
			{:else}
				<LivingGradient palette={wine ? wineMoods[wine.type].palette : eveningMood.palette} />
			{/if}
			<a href="/actus/{activity.id}">
				<div class="story">
					<p class="who">
						<Avatar name={activity.friend} size={26} />
						<span><strong>{activity.friend}</strong> {activity.kind === 'bottle' ? 'a goûté' : activity.kind === 'evening' ? 'a reçu' : 'a visité'}</span>
					</p>
					<h2>{activity.kind === 'bottle' ? wine?.title : activity.kind === 'evening' ? activity.title : activity.name}</h2>
					{#if activity.kind === 'bottle'}
						<p class="quote">{activity.comment}</p>
					{:else if activity.kind === 'evening'}
						<p class="guests">
							<span class="faces">{#each activity.guests as guest (guest)}<Avatar name={guest} size={28} />{/each}</span>
							{describeGuests(activity.guests)}
						</p>
					{:else}
						<p>{activity.placeType}, {activity.city}</p>
					{/if}
				</div>
				{#if wine}
					<div class="bottle"><BottleStage {wine} /></div>
				{:else if activity.kind === 'evening'}
					<div class="prints">
						{#each activity.photos as photo (photo.path)}<img src={photo.path} alt="" decoding="async" />{/each}
					</div>
				{/if}
				<time datetime={activity.date}>{formatDay(activity.date)}</time>
			</a>
		</li>
	{/each}
</ol>

<style>
	header {
		position: relative;
		padding: calc(26px + env(safe-area-inset-top)) var(--gutter) 40px;
		color: #fff;
		background:
			radial-gradient(70% 90% at 95% 0%, var(--color-terracotta), transparent),
			radial-gradient(60% 80% at 0% 100%, var(--color-brown), transparent), var(--color-wine);
	}
	header a {
		position: absolute;
		top: calc(24px + env(safe-area-inset-top));
		right: 16px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: rgb(0 0 0 / 0.28);
	}
	header p {
		margin-top: 8px;
		font-size: 13px;
		font-weight: 600;
	}
	/* Des bandeaux inclinés, chacun recouvrant un peu le précédent. */
	li {
		--slant: 20px;
		position: relative;
		margin-top: calc(-1 * var(--slant));
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
		view-timeline: --bottle-light block;
	}
	li.mirrored {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	li > a {
		position: relative;
		display: block;
		height: 188px;
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	li > a:active {
		scale: 0.97;
	}
	.story {
		position: absolute;
		z-index: 1;
		top: 34px;
		left: var(--gutter);
		width: 54%;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		line-height: 1.2;
	}
	h2 {
		margin: 7px 0 6px;
		font-size: 34px;
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	.quote {
		font: italic 400 17px/1.2 var(--font-accent);
		text-wrap: pretty;
	}
	.story > p:last-child {
		font-size: 15px;
		font-weight: 600;
	}
	.story > .quote:last-child {
		font-size: 17px;
		font-weight: 400;
	}
	time {
		position: absolute;
		right: 14px;
		bottom: 30px;
		z-index: 2;
		font-size: 13px;
		font-weight: 700;
	}
	/* La bouteille déborde du bandeau : on n'en voit que le caractère. */
	.bottle {
		position: absolute;
		top: 24px;
		right: 86px;
		height: 330px;
		rotate: 13deg;
		transform-origin: 50% 40%;
	}
	.prints {
		position: absolute;
		top: 20px;
		right: 18px;
		width: 136px;
		height: 104px;
	}
	.prints img {
		position: absolute;
		width: 78px;
		height: 100px;
		object-fit: cover;
		border: 4px solid #fff;
		box-shadow: 0 8px 18px -6px rgb(0 0 0 / 0.55);
	}
	.prints img:nth-child(1) {
		z-index: 2;
		left: 4px;
		rotate: -9deg;
	}
	.prints img:nth-child(2) {
		z-index: 1;
		left: 34px;
		rotate: 3deg;
	}
	.prints img:nth-child(3) {
		left: 62px;
		rotate: 14deg;
	}
	.guests {
		display: flex;
		align-items: center;
		gap: 8px;
		line-height: 1.15;
		text-wrap: balance;
	}
	.faces {
		display: flex;
		flex: none;
		padding-left: 9px;
	}
	.faces > :global(*) {
		margin-left: -9px;
		box-shadow: 0 0 0 2px #4b1416;
	}
	.scenery {
		position: absolute;
		inset: -14% 0;
		width: 100%;
		height: 128%;
		object-fit: cover;
	}
	.place > a {
		background: linear-gradient(80deg, rgb(28 8 6 / 0.88) 18%, rgb(28 8 6 / 0.5) 58%, rgb(28 8 6 / 0.25));
	}
	.place .story {
		width: 78%;
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.bottle,
			.prints,
			.scenery {
				animation: drift linear both;
				animation-timeline: --bottle-light;
			}
			.prints {
				animation-name: sway;
			}
			.scenery {
				animation-name: pan;
			}
		}
	}
	@keyframes drift {
		from {
			transform: translateY(30px) rotate(5deg);
		}
		to {
			transform: translateY(-30px) rotate(-5deg);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(5deg);
		}
		to {
			transform: rotate(-5deg);
		}
	}
	@keyframes pan {
		from {
			transform: translateY(-9%);
		}
		to {
			transform: translateY(9%);
		}
	}
</style>
