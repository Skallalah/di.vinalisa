<script lang="ts">
	import { robeHues } from '#lib/domain/robe.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	const draft = $derived(draftState.current);
</script>

<h1>La robe</h1>
{#if draft}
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
{/if}
