<script lang="ts">
	import type { WineColor } from '#lib/domain/wine.ts';
	import GrapeIcon from './GrapeIcon.svelte';
	import IconTabs from './IconTabs.svelte';

	/** Rouge ou blanc : le même choix, au même endroit, partout où l'on parle de raisins ou de vins. */
	let { color = $bindable(), of = 'grapes' }: { color: WineColor; of?: 'grapes' | 'wines' } = $props();

	const names = {
		grapes: { group: 'Couleur des raisins', red: 'Raisins noirs', white: 'Raisins blancs' },
		wines: { group: 'Couleur du vin', red: 'Vins rouges', white: 'Vins blancs' }
	};
</script>

<IconTabs
	bind:value={color}
	label={names[of].group}
	options={[
		{ id: 'red', name: names[of].red },
		{ id: 'white', name: names[of].white }
	]}
>
	{#snippet icon(id)}<GrapeIcon color={id} />{/snippet}
</IconTabs>
