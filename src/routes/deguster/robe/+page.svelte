<script lang="ts">
	import WineGlass from '#lib/components/WineGlass.svelte';
	import { robeMoods } from '#lib/design/palettes.ts';
	import { robeHues } from '#lib/domain/robe.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	const draft = $derived(draftState.current);
</script>

{#if draft}
	<div class="screen">
		<WineGlass robe={draft.robe} mood={robeMoods[draft.color]} framing={{ x: 0.5, y: 0.36, width: 290 }} pourOnStart />
		<fieldset>
			<legend>La robe</legend>
			{#each robeHues[draft.color] as { id, label } (id)}
				<label>
					<input
						type="radio"
						name="hue"
						checked={draft.robe.hue === id}
						onchange={() => draftState.setRobe({ hue: id })}
					/>{label}
				</label>
			{/each}
		</fieldset>
	</div>
{/if}

<style>
	.screen {
		position: relative;
		height: calc(100svh - var(--tab-bar-height));
	}
	fieldset {
		position: absolute;
		bottom: 20px;
		left: 20px;
		border: 0;
	}
</style>
