<script lang="ts">
	import AromaStep from '#lib/components/tasting/AromaStep.svelte';
	import { draftState } from '#lib/state/draft.svelte.ts';
</script>

<AromaStep editor={draftState} />
