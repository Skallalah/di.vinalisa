<script lang="ts">
	import { robeHues, type RobeHue } from '#lib/domain/robe.ts';
	import type { WineColor } from '#lib/domain/wine.ts';

	let {
		color,
		value,
		onchange
	}: { color: WineColor; value: RobeHue; onchange: (hue: RobeHue) => void } = $props();
</script>

<fieldset>
	<legend class="visually-hidden">Teinte du vin</legend>
	{#each robeHues[color] as { id, label, colorHex } (id)}
		<label>
			<input
				class="visually-hidden"
				type="radio"
				name="hue"
				checked={value === id}
				onchange={() => onchange(id)}
			/>
			<i style:--hue={colorHex}></i>
			{label}
		</label>
	{/each}
</fieldset>

<style>
	fieldset {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		border: 0;
	}
	label {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 6px;
		padding-block: 6px;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		user-select: none;
	}
	/* Un vin vu du dessus : le cœur est dense, le disque s'éclaircit au bord. */
	i {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			oklch(from var(--hue) calc(l - 0.09) calc(c * 1.2) h) 0 30%,
			var(--hue) 62%,
			color-mix(in oklab, var(--hue), #fff 38%) 100%
		);
		box-shadow:
			0 0 0 3px var(--color-paper),
			0 0 0 4px rgb(0 0 0 / 0.16);
		transition:
			transform var(--motion-base) var(--motion-spring),
			box-shadow var(--motion-base);
	}
	input:checked + i {
		transform: scale(1.14);
		box-shadow:
			0 0 0 3px var(--color-paper),
			0 0 0 5.5px var(--color-ink);
	}
	label:has(:checked) {
		font-weight: 800;
	}
	input:focus-visible + i {
		outline: 3px solid var(--color-terracotta);
		outline-offset: 7px;
	}
</style>
