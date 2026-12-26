<script lang="ts">
	import EveningLobby from '#lib/components/evening/EveningLobby.svelte';
	import EveningReveal from '#lib/components/evening/EveningReveal.svelte';
	import EveningSummary from '#lib/components/evening/EveningSummary.svelte';
	import EveningTable from '#lib/components/evening/EveningTable.svelte';
	import { eveningState } from '#lib/state/evening.svelte.ts';

	const screens = { lobby: EveningLobby, tasting: EveningTable, revealed: EveningReveal, finished: EveningSummary };
	const evening = $derived(eveningState.current);
	const Screen = $derived(evening && screens[evening.phase]);
</script>

{#if evening && Screen}<Screen {evening} />{/if}
