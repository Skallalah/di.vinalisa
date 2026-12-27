<script lang="ts">
	import { bottleParts } from '#lib/domain/library.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import BottleStage from '../BottleStage.svelte';

	/** Une vraie bouteille, dont chaque partie se nomme au toucher. */
	const wine = findWine('creisses')!;
	let index = $state(2);
</script>

<div class="stage">
	<div class="bottle"><BottleStage {wine} /></div>
	{#each bottleParts as { name, height }, position (name)}
		<button aria-pressed={position === index} style:top="{height * 100}%" onclick={() => (index = position)}>
			<i></i><span>{name}</span>
		</button>
	{/each}
</div>

<style>
	.stage {
		position: relative;
		height: min(620px, 78svh);
		margin-block: 24px;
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
		font: 400 34px/1 var(--font-display);
		letter-spacing: -0.03em;
		transform-origin: 0 50%;
		transition: scale var(--motion-slow) var(--motion-spring), color var(--motion-base);
	}
	[aria-pressed='true'] span {
		color: var(--color-wine);
		scale: 1.28;
	}
</style>
