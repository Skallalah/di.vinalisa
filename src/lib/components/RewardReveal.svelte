<script lang="ts">
	import { rewardState } from '#lib/state/rewards.svelte.ts';
	import CapDialog from './CapDialog.svelte';
	import CapStage from './CapStage.svelte';
	import { formatBottlePath } from './FormatShelf.svelte';

	/** Le moment où une capsule saute : elle jaillit en tournoyant dans une gerbe de bulles. */
	const reward = $derived(rewardState.current);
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
		<CapDialog label={reward.kind === 'badge' ? reward.badge.title : reward.format.name} onclose={() => rewardState.dismiss()}>
			{#snippet children(close)}
				<div class="bubbles" aria-hidden="true">
					{#each bubbles as { left, size, delay, duration }, index (index)}
						<i style:left="{left}%" style:width="{size}px" style:animation-delay="{delay}ms" style:animation-duration="{duration}ms"></i>
					{/each}
				</div>
				{#if reward.kind === 'badge'}
					<div class="cap"><CapStage face={reward.badge} isTossed /></div>
					<p class="metal">{reward.badge.metal && metalPhrases[reward.badge.metal]}</p>
					<h2>{reward.badge.title}</h2>
				{:else}
					<img src={formatBottlePath} alt="" />
					<p class="metal">Ton palais grandit</p>
					<h2>{reward.format.name}</h2>
				{/if}
				<button onclick={close}>Continuer</button>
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
		border-radius: 50%;
		background: radial-gradient(circle at 32% 28%, #fff, rgb(255 226 180 / 0.35) 40%, rgb(255 226 180 / 0.1) 62%, rgb(255 240 214 / 0.6));
		animation: rise 2s cubic-bezier(0.3, 0.2, 0.6, 1) 2 backwards;
		opacity: 0;
	}
	.cap {
		width: min(100%, 52dvh);
	}
	img {
		height: 46dvh;
		margin-bottom: 26px;
		animation: grow 1100ms var(--motion-ease-out) backwards;
	}
	.metal {
		position: relative;
		font: italic 400 24px/1.2 var(--font-accent);
	}
	h2 {
		position: relative;
		margin-top: 6px;
		font-size: clamp(46px, 14vw, 66px);
		line-height: 0.94;
		letter-spacing: -0.04em;
	}
	.metal,
	h2 {
		animation: settle 700ms 700ms var(--motion-ease-out) backwards;
	}
	button {
		position: relative;
		margin-top: 34px;
		min-height: 54px;
		padding-inline: 38px;
		border-radius: 999px;
		background: #fff;
		color: var(--color-wine);
		font-weight: 800;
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
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(26px);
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
		.metal,
		h2 {
			animation: none;
		}
	}
</style>
