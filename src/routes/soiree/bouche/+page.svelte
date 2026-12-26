<script lang="ts">
	import PalateStep from '#lib/components/tasting/PalateStep.svelte';
	import { blindNoteState } from '#lib/state/evening.svelte.ts';
</script>

<PalateStep editor={blindNoteState} />
