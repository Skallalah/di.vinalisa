<script lang="ts">
	import RobeStep from '#lib/components/tasting/RobeStep.svelte';
	import { draftState } from '#lib/state/draft.svelte.ts';
</script>

<RobeStep editor={draftState} />
