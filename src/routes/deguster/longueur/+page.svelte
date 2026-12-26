<script lang="ts">
	import FinishStep from '#lib/components/tasting/FinishStep.svelte';
	import { draftState } from '#lib/state/draft.svelte.ts';
</script>

<FinishStep editor={draftState} />
