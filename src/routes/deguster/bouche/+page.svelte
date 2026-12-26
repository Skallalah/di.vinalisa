<script lang="ts">
	import PalateStep from '#lib/components/tasting/PalateStep.svelte';
	import { draftState } from '#lib/state/draft.svelte.ts';
</script>

<PalateStep editor={draftState} />
