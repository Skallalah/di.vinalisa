<script lang="ts">
	import RobeStep from '#lib/components/tasting/RobeStep.svelte';
	import { blindNoteState } from '#lib/state/evening.svelte.ts';
</script>

<RobeStep editor={blindNoteState} />
