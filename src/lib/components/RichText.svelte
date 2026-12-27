<script lang="ts">
	import { emphasize, typeset } from '#lib/domain/format.ts';

	/** Un texte d'infographie, avec ses mots en gras. */
	let { text }: { text: string } = $props();
</script>

<p>{#each emphasize(typeset(text)) as part, index (index)}{#if part.isStrong}<strong>{part.text}</strong>{:else}{part.text}{/if}{/each}</p>

<style>
	strong {
		font-weight: 800;
	}
</style>
