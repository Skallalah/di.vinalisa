<script lang="ts">
	import AromaStep from '#lib/components/tasting/AromaStep.svelte';
	import { blindNoteState } from '#lib/state/evening.svelte.ts';
</script>

<AromaStep editor={blindNoteState} />
