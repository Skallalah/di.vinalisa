<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import BandHeader from '#lib/components/BandHeader.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { activities } from '#lib/domain/activity.ts';
	import { describeGuests, formatDay } from '#lib/domain/format.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';

	/* Des brèves : noir, blanc, gris se suivent, pour que deux voisines ne se confondent jamais. */
	const sheets = ['black', 'white', 'grey'] as const;
	const entries = activities.map((activity, index) => ({
		activity,
		wine: activity.kind === 'bottle' ? findWine(activity.wineId) : undefined,
		sheet: sheets[index % sheets.length]
	}));
</script>

<svelte:head><title>Mes actus | Di.Vinalisa</title></svelte:head>

<div class="magazine">
	<BandHeader main="Les actus" sub="de mes amis">
		{#snippet action()}
			<a class="icon-button" href="/compte" aria-label="Mon compte"><Icon name="profile" /></a>
		{/snippet}
	</BandHeader>
	<p class="fiction">Amis, soirées et lieux fictifs, pour la démonstration</p>
	<ol>
		{#each entries as { activity, wine, sheet }, index (activity.id)}
			<li class={[sheet, activity.kind, { mirrored: index % 2 }]} data-band={activity.id}>
				<a href="/actus/{activity.id}">
					<p class="who">
						<Avatar name={activity.friend} size={22} />
						<span><strong>{activity.friend}</strong> {activity.kind === 'bottle' ? 'a goûté' : activity.kind === 'evening' ? 'a reçu' : 'a visité'}</span>
					</p>
					<h2>{activity.kind === 'bottle' ? wine?.title : activity.kind === 'evening' ? activity.title : activity.name}</h2>
					{#if activity.kind === 'bottle'}
						<p class="quote">{activity.comment}</p>
					{:else if activity.kind === 'evening'}
						<p class="detail">{describeGuests(activity.guests)}</p>
					{:else}
						<p class="detail">{activity.placeType}, {activity.city}</p>
					{/if}
					<div class="foot">
						<time datetime={activity.date}>{formatDay(activity.date)}</time>
						{#if activity.kind === 'evening'}
							<span class="faces">{#each activity.guests as guest (guest)}<Avatar name={guest} size={22} />{/each}</span>
						{/if}
					</div>
					{#if wine}
						<div class="bottle"><BottleStage {wine} /></div>
					{:else if activity.kind !== 'bottle'}
						<div class="shot"><img src={activity.photos[0].path} alt="" decoding="async" /></div>
					{/if}
				</a>
			</li>
		{/each}
	</ol>
</div>

<style>
	.magazine {
		background: #fff;
		color: #000;
		overflow: clip;
	}
	.fiction {
		padding: 0 var(--gutter) 24px;
		font-size: 12.5px;
		font-weight: 600;
		color: var(--grey-text);
	}
	/* Des brèves coupées en biais, chacune mordant sur la précédente, une fois dans chaque sens. */
	li {
		--slant: 18px;
		/* La part de la brève laissée à la photo ou à la bouteille. */
		--picture: 40%;
		position: relative;
		height: 198px;
		margin-top: calc(-1 * var(--slant));
		overflow: clip;
		clip-path: polygon(0 var(--slant), 100% 0, 100% 100%, 0 100%);
		view-timeline: --bottle-light block;
	}
	li.mirrored {
		clip-path: polygon(0 0, 100% var(--slant), 100% 100%, 0 100%);
	}
	li.white {
		background: #fff;
		color: #000;
	}
	li.grey {
		background: var(--grey-2);
		color: #000;
	}
	li > a {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		height: 100%;
		padding: calc(var(--slant) + 10px) var(--picture) calc(var(--slant) + 6px) var(--gutter);
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	li.mirrored > a {
		padding-inline: calc(var(--picture) + 14px) 10px;
	}
	li > a:active {
		scale: 0.98;
	}
	/* Le biais rogne le bord : l'anneau de focus se dessine à l'intérieur de la brève. */
	li > a:focus-visible {
		outline-offset: calc(-1 * var(--slant));
	}
	.who {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		line-height: 1.2;
	}
	h2 {
		margin: 7px 0 5px;
		font-size: clamp(29px, 8.4vw, 35px);
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	li.bottle h2 {
		font-size: clamp(40px, 11.6vw, 50px);
	}
	.quote {
		font: italic 400 16px/1.2 var(--font-accent);
		text-wrap: pretty;
	}
	.detail {
		font-size: 13px;
		font-weight: 600;
		line-height: 1.2;
		text-wrap: balance;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 22px;
		margin-top: auto;
	}
	time {
		font: italic 800 12px/1 var(--font-ui);
		text-transform: uppercase;
	}
	.faces {
		display: flex;
		padding-left: 5px;
	}
	.faces > :global(*) {
		margin-left: -5px;
	}

	/* La bouteille, bien plus grande que la brève : on n'en garde que l'épaule et l'étiquette. */
	a > .bottle {
		position: absolute;
		top: -92px;
		right: 30px;
		height: 320px;
		rotate: 10deg;
	}
	li.mirrored a > .bottle {
		right: auto;
		left: 30px;
		rotate: -10deg;
	}

	/* La photo à fond perdu sur toute la hauteur, séparée du texte par un biais. */
	.shot {
		position: absolute;
		inset: 0 0 0 auto;
		width: var(--picture);
		overflow: hidden;
		clip-path: polygon(30px 0, 100% 0, 100% 100%, 0 100%);
	}
	li.mirrored .shot {
		inset: 0 auto 0 0;
		clip-path: polygon(0 0, 100% 0, calc(100% - 30px) 100%, 0 100%);
	}
	.shot img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			a > .bottle {
				animation: rise linear both;
				animation-timeline: --bottle-light;
			}
			li.mirrored a > .bottle {
				animation-name: rise-mirrored;
			}
			.shot img {
				animation: pan linear both;
				animation-timeline: --bottle-light;
			}
		}
	}
	@keyframes rise {
		from {
			transform: translateY(28px) rotate(6deg);
		}
		to {
			transform: translateY(-28px) rotate(-8deg);
		}
	}
	@keyframes rise-mirrored {
		from {
			transform: translateY(28px) rotate(-6deg);
		}
		to {
			transform: translateY(-28px) rotate(8deg);
		}
	}
	@keyframes pan {
		from {
			transform: translateY(-10%) scale(1.24);
		}
		to {
			transform: translateY(10%) scale(1.24);
		}
	}
</style>
