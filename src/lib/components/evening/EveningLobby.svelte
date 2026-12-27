<script lang="ts">
	import { startTasting, type Evening } from '#lib/domain/evening.ts';
	import { formatDay } from '#lib/domain/format.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';
	import BrandTitle from '../BrandTitle.svelte';
	import EveningFrame from './EveningFrame.svelte';
	import JoinCode from './JoinCode.svelte';
	import MainAction from './MainAction.svelte';
	import TableRing from './TableRing.svelte';

	/** L'arrivée des invités. L'hôte montre le code et lance ; les autres prennent place. */
	let { evening }: { evening: Evening } = $props();

	const isHost = $derived(evening.role === 'host');
	const count = $derived(evening.participants.length);
	const bottles = $derived(`${evening.wines.length} ${evening.wines.length > 1 ? 'bouteilles' : 'bouteille'}`);
</script>

<EveningFrame title={evening.name}>
	<header>
		<BrandTitle main={evening.name} sub={isHost ? formatDay(evening.startedAt) : `chez ${evening.host}`} />
	</header>
	{#if isHost}<JoinCode code={evening.code} />{/if}
	<div class={['ring', { small: isHost }]}>
		<TableRing participants={evening.participants} seatCount={evening.expected.length + (isHost ? 0 : 1)}>
			<div class="count">
				<b>{count}</b>
				<span>{count ? 'à table' : 'On attend du monde'}</span>
			</div>
		</TableRing>
	</div>
	{#if isHost}
		<MainAction
			disabled={!count}
			hint={count ? `${bottles} au programme` : 'Montre le code à tes invités'}
			onclick={() => eveningState.apply(startTasting)}>Lancer le premier vin</MainAction
		>
	{:else}
		<div class="waiting">
			<p>{bottles} à l’aveugle. {evening.host} lance la première quand la table est au complet.</p>
			<small>Participants et réponses simulés dans cette version.</small>
		</div>
	{/if}
</EveningFrame>

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 16px var(--gutter);
		overflow-wrap: anywhere;
	}
	/* Un nom de soirée peut être long : le titre reste une manchette, pas un pavé. */
	header :global(h1 span:first-child) {
		font-size: clamp(30px, 9vw, 44px);
	}
	.ring {
		padding: 10px var(--gutter);
	}
	.small {
		margin-inline: auto;
		width: min(100%, 36svh + 44px);
	}
	.count {
		display: grid;
		justify-items: center;
		margin-bottom: 4%;
	}
	b {
		font: 400 124px/0.75 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.count span {
		margin-top: 10px;
		font: italic 400 21px/1.1 var(--font-accent);
	}
	.waiting {
		display: grid;
		gap: 12px;
		margin-top: auto;
		padding: 0 var(--gutter) 40px;
	}
	.waiting p {
		padding-top: 16px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
		font: 400 25px/1.18 var(--font-display);
		text-wrap: balance;
	}
	small {
		font-size: 13px;
		color: var(--grey-text);
	}
	/* Écrans moyens : la table se resserre pour tenir entre le code et le bouton. */
	@media (max-height: 870px) {
		.ring {
			padding-block: 0;
		}
		.small {
			width: min(100%, 30svh + 44px);
		}
	}
	@media (max-height: 720px) {
		.ring {
			padding-block: 0;
			margin-top: -18px;
		}
		.small {
			width: min(100%, 29svh + 44px);
		}
		b {
			font-size: 74px;
		}
		.waiting {
			gap: 6px;
			padding-bottom: 24px;
		}
		.waiting p {
			padding-top: 8px;
			font-size: 19px;
		}
	}
</style>
