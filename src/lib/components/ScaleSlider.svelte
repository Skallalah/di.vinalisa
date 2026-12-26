<script lang="ts">
	import type { Scale } from '#lib/domain/robe.ts';

	let {
		label,
		lowLabel,
		highLabel,
		value,
		onchange
	}: {
		label: string;
		lowLabel: string;
		highLabel: string;
		value: Scale;
		onchange: (value: Scale) => void;
	} = $props();
</script>

<div class="scale">
	<input
		type="range"
		min="1"
		max="5"
		step="1"
		{value}
		aria-label={label}
		aria-valuetext="{value} sur 5"
		style:--ratio={(value - 1) / 4}
		oninput={(event) => onchange(Number(event.currentTarget.value) as Scale)}
	/>
	<div class="ends" aria-hidden="true"><span>{lowLabel}</span><span>{highLabel}</span></div>
</div>

<style>
	input {
		--thumb: 32px;
		appearance: none;
		display: block;
		width: 100%;
		height: 44px;
		background: none;
		cursor: pointer;
		touch-action: pan-y;
	}
	input::-webkit-slider-runnable-track {
		height: 10px;
		border-radius: 5px;
		background:
			linear-gradient(var(--color-wine) 0 0) 0 / calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--ratio, 0)) 100% no-repeat,
			rgb(0 0 0 / 0.13);
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: var(--thumb);
		height: var(--thumb);
		margin-top: -11px;
		border-radius: 50%;
		border: 3px solid var(--color-paper);
		background: var(--color-wine);
		box-shadow: 0 2px 8px rgb(60 20 15 / 0.4);
		transition: transform var(--motion-fast) var(--motion-ease-out);
	}
	input:active::-webkit-slider-thumb {
		transform: scale(1.2);
	}
	input::-moz-range-track {
		height: 10px;
		border-radius: 5px;
		background: rgb(0 0 0 / 0.13);
	}
	input::-moz-range-progress {
		height: 10px;
		border-radius: 5px;
		background: var(--color-wine);
	}
	input::-moz-range-thumb {
		width: 28px;
		height: 28px;
		border: 3px solid var(--color-paper);
		background: var(--color-wine);
	}
	.ends {
		display: flex;
		justify-content: space-between;
		font-size: 14px;
		font-weight: 600;
	}
</style>
