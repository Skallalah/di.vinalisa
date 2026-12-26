<script lang="ts">
	import FinishStep from '#lib/components/tasting/FinishStep.svelte';
	import { blindNoteState } from '#lib/state/evening.svelte.ts';
</script>

<FinishStep editor={blindNoteState} />
