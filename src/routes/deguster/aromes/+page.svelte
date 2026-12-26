<script lang="ts">
	import AromaWord from '#lib/components/AromaWord.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { aromaPalette, robeMoods } from '#lib/design/palettes.ts';
	import { motion } from '#lib/design/tokens.ts';
	import { aromaFamilies, findAromas, type Aroma } from '#lib/domain/aromas.ts';
	import { draftState } from '#lib/state/draft.svelte.ts';

	const draft = $derived(draftState.current);
	let backdrop = $state<HTMLElement>();

	function toggle(aroma: Aroma, event: MouseEvent) {
		const isAdded = !draft?.aromas.includes(aroma.id);
		draftState.toggleAroma(aroma.id);
		if (isAdded) spread(aroma.colorHex, event.currentTarget as HTMLElement);
	}

	/** L'arôme se répand depuis son mot, puis se fond dans le décor. */
	function spread(color: string, origin: HTMLElement) {
		if (!backdrop || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const from = origin.getBoundingClientRect();
		const frame = backdrop.getBoundingClientRect();
		const drop = document.createElement('i');
		drop.style.cssText = `position:absolute;width:200px;height:200px;margin:-100px;border-radius:50%;left:${from.x + from.width / 2 - frame.x}px;top:${from.y + from.height / 2 - frame.y}px;background:radial-gradient(closest-side,${color},transparent)`;
		backdrop.append(drop);
		drop.animate(
			[
				{ transform: 'scale(0.2)', opacity: 0.85 },
				{ transform: 'scale(9)', opacity: 0 }
			],
			{ duration: motion.reveal, easing: 'cubic-bezier(0.15, 0.7, 0.3, 1)' }
		).onfinish = () => drop.remove();
	}
</script>

<svelte:head><title>Les arômes | Di.Vinalisa</title></svelte:head>

{#if draft}
	<div class="screen">
		<div class="backdrop" bind:this={backdrop}>
			<LivingGradient palette={aromaPalette(robeMoods[draft.color], findAromas(draft.aromas))} />
		</div>
		<header><TastingHeader main="Les arômes" sub="ce que le verre te rappelle" /></header>
		{#each aromaFamilies as family (family.label)}
			<div class="family" role="group" aria-label={family.label}>
				<h2>{family.label}</h2>
				<div class="words">
					{#each family.aromas as aroma (aroma.id)}
						<AromaWord
							{aroma}
							isChosen={draft.aromas.includes(aroma.id)}
							ontoggle={(event) => toggle(aroma, event)}
						/>
					{/each}
				</div>
			</div>
		{/each}
		<div class="footer"><TastingFooter /></div>
	</div>
{/if}

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-height: calc(100svh - var(--bottom-height));
	}
	.backdrop {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 14px;
	}
	.family {
		position: relative;
		padding: 5px var(--gutter);
	}
	h2 {
		font: italic 400 19px/1.3 var(--font-accent);
	}
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		margin-inline: -13px;
	}
	.footer {
		position: relative;
		padding: 10px var(--gutter) 30px;
	}
</style>
