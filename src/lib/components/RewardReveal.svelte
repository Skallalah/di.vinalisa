<script lang="ts">
	import { rewardState, type Reward } from '#lib/state/rewards.svelte.ts';
	import CapDialog from './CapDialog.svelte';
	import CapStage from './CapStage.svelte';
	import { formatBottlePath } from './FormatShelf.svelte';

	/** Le moment où une capsule saute : elle jaillit en tournoyant dans une gerbe de bulles. */
	const reward = $derived(rewardState.current);
	const titleOf = (earned: Reward) => (earned.kind === 'badge' ? earned.badge.title : earned.format.name);
	const metalPhrases = { copper: 'Capsule de cuivre', silver: 'Capsule d’argent', gold: 'Capsule d’or' };
	const bubbles = Array.from({ length: 26 }, (_, index) => ({
		left: (index * 37) % 100,
		size: 5 + ((index * 7) % 15),
		delay: (index * 83) % 1300,
		duration: 1700 + ((index * 131) % 1500)
	}));
</script>

{#if reward}
	{#key reward}
		<CapDialog label={titleOf(reward)} onclose={() => rewardState.dismiss()}>
			{#snippet children(close)}
				<div class="bubbles" aria-hidden="true">
					{#each bubbles as { left, size, delay, duration }, index (index)}
						<i style:left="{left}%" style:width="{size}px" style:animation-delay="{delay}ms" style:animation-duration="{duration}ms"></i>
					{/each}
				</div>
				<div class="streak" aria-hidden="true"></div>
				{#if reward.kind === 'badge'}
					<div class="cap"><CapStage face={reward.badge} isTossed /></div>
				{:else}
					<img src={formatBottlePath} alt="" />
				{/if}
				<div class="banner">
					<p class="metal">{reward.kind === 'badge' ? reward.badge.metal && metalPhrases[reward.badge.metal] : 'Ton palais grandit'}</p>
					<h2 style:--letters={Math.max(8, ...titleOf(reward).split(/[\s-]/).map((word) => word.length))}>{titleOf(reward)}</h2>
				</div>
				<button class="button" onclick={close}>Continuer</button>
			{/snippet}
		</CapDialog>
	{/key}
{/if}

<style>
	.bubbles {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	i {
		position: absolute;
		bottom: -30px;
		aspect-ratio: 1;
		border: 1px solid rgb(255 255 255 / 0.65);
		border-radius: 50%;
		animation: rise 2s cubic-bezier(0.3, 0.2, 0.6, 1) 2 backwards;
		opacity: 0;
	}
	/* Un trait de gris qui traverse derrière la capsule, à contresens de la banderole. */
	.streak {
		position: absolute;
		top: 24%;
		left: -10%;
		width: 120%;
		height: 17%;
		background: var(--grey-2);
		rotate: 9deg;
		pointer-events: none;
		animation: cross-back 800ms var(--motion-ease-out) backwards;
	}
	.cap {
		position: relative;
		z-index: 1;
		flex: none;
		width: min(108%, 50dvh);
	}
	img {
		position: relative;
		z-index: 1;
		height: 44dvh;
		margin-bottom: 8px;
		animation: grow 1100ms var(--motion-ease-out) backwards;
	}
	/* La banderole blanche, inclinée d'un bord à l'autre de l'écran. */
	.banner {
		position: relative;
		flex: none;
		align-self: stretch;
		margin: -6px calc(-1 * var(--gutter) - 14px) 0;
		padding: 20px 34px 22px;
		background: #fff;
		color: #000;
		rotate: -5deg;
		animation: cross 800ms 450ms var(--motion-ease-out) backwards;
	}
	.metal {
		font: italic 400 24px/1.2 var(--font-accent);
	}
	h2 {
		margin-top: 4px;
		font: italic 800 min(60px, 15vw, (min(100vw, var(--page-width)) - 2 * var(--gutter)) / (var(--letters) * 0.7)) / 0.92 var(--font-ui);
		letter-spacing: -0.035em;
		text-transform: uppercase;
	}
	button {
		flex: none;
		z-index: 1;
		margin-top: 40px;
		min-width: 200px;
	}
	@keyframes rise {
		10% {
			opacity: 1;
		}
		80% {
			opacity: 0.9;
		}
		to {
			transform: translateY(-104dvh);
			opacity: 0;
		}
	}
	@keyframes cross {
		from {
			translate: -105% 0;
		}
	}
	@keyframes cross-back {
		from {
			translate: 105% 0;
		}
	}
	@keyframes grow {
		from {
			opacity: 0;
			transform: translateY(20%) scale(0.5);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		i,
		img,
		.streak,
		.banner {
			animation: none;
		}
	}
</style>
