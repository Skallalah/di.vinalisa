<script lang="ts">
	import { bottleParts, bottleSizes } from '#lib/domain/library.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import BottleStage from '../BottleStage.svelte';
	import Steps from './Steps.svelte';

	/** Une vraie bouteille, dont chaque partie se nomme au toucher. */
	const wine = findWine('creisses')!;
	let index = $state(2);
	let view = $state(0);
	let size = $state(4);
	const standard = 0.75;
	/** Une bouteille huit fois plus grande est deux fois plus haute. */
	const heightOf = (liters: number) => Math.cbrt(liters / 15) * 100;
	const equivalent = $derived(bottleSizes[size].liters / standard);
	const amount = new Intl.NumberFormat('fr-FR');
</script>

<Steps label="Regarder la bouteille" options={['Ses parties', 'Ses tailles']} value={view} onchange={(next) => (view = next)} />
{#if view === 0}
	<div class="stage">
		<div class="bottle"><BottleStage {wine} /></div>
		{#each bottleParts as { name, height }, position (name)}
			<button aria-pressed={position === index} style:top="{height * 100}%" onclick={() => (index = position)}>
				<i></i><span>{name}</span>
			</button>
		{/each}
	</div>
{:else}
	<div class="sizes">
		<div class="big" style:height="{heightOf(bottleSizes[size].liters)}%"><BottleStage {wine} /></div>
		<div class="usual" style:height="{heightOf(standard)}%"><BottleStage {wine} /></div>
	</div>
	<div class="name" aria-live="polite">
		<h2>{bottleSizes[size].name}</h2>
		<p>{amount.format(bottleSizes[size].liters)} L{equivalent > 1 ? `, soit ${amount.format(equivalent)} bouteilles` : ''}</p>
	</div>
	<input type="range" min="0" max={bottleSizes.length - 1} bind:value={size} aria-label="Taille de la bouteille" aria-valuetext={bottleSizes[size].name} />
{/if}

<style>
	.sizes {
		position: relative;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 18%;
		height: min(430px, 42svh);
	}
	.big {
		transition: height var(--motion-slow) var(--motion-spring);
	}
	.usual {
		opacity: 0.32;
	}
	.name {
		text-align: center;
	}
	h2 {
		font-size: 42px;
		letter-spacing: -0.04em;
	}
	input {
		width: 100%;
		height: 44px;
		accent-color: var(--color-wine);
	}
	.stage {
		position: relative;
		height: min(560px, 66svh);
		margin-block: 10px;
	}
	.bottle {
		position: absolute;
		inset: 0 58% 0 0;
	}
	button {
		position: absolute;
		left: 21%;
		right: 0;
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 48px;
		text-align: left;
		transform: translateY(-50%);
	}
	i {
		flex: 0 0 32%;
		height: 2px;
		background: currentColor;
		transform-origin: 0 50%;
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	i::before {
		content: '';
		display: block;
		width: 12px;
		height: 12px;
		border: 2px solid #fff;
		border-radius: 50%;
		background: var(--color-wine);
		translate: -6px -5px;
	}
	span {
		font: 400 30px/1 var(--font-display);
		letter-spacing: -0.03em;
		transform-origin: 0 50%;
		transition: scale var(--motion-slow) var(--motion-spring), color var(--motion-base);
	}
	[aria-pressed='true'] span {
		color: var(--color-wine);
		scale: 1.28;
	}
</style>
