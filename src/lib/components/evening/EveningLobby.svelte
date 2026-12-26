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
	}
	.ring {
		padding: 14px var(--gutter);
	}
	.small {
		margin-inline: auto;
		width: min(100%, 36svh + 44px);
	}
	.count {
		display: grid;
		justify-items: center;
		margin-bottom: 12%;
	}
	b {
		font: 400 82px/0.8 var(--font-display);
		letter-spacing: -0.05em;
		font-variant-numeric: lining-nums;
	}
	.count span {
		margin-top: 8px;
		font: italic 400 20px/1.1 var(--font-accent);
	}
	.waiting {
		display: grid;
		gap: 10px;
		margin-top: auto;
		padding: 0 var(--gutter) 40px;
		text-align: center;
	}
	.waiting p {
		font: 400 23px/1.2 var(--font-display);
		text-wrap: balance;
	}
	small {
		font-size: 13px;
		color: var(--text-soft);
	}
	@media (max-height: 720px) {
		.ring {
			padding-block: 0;
			margin-top: -18px;
		}
		.small {
			width: min(100%, 33svh + 44px);
		}
		b {
			font-size: 58px;
		}
		.waiting {
			gap: 6px;
			padding-bottom: 30px;
		}
		.waiting p {
			font-size: 19px;
		}
	}
</style>
