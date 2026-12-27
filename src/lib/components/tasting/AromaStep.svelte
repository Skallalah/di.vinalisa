<script lang="ts">
	import AromaTile, { customColor } from '#lib/components/AromaTile.svelte';
	import BottomSheet from '#lib/components/BottomSheet.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { motion } from '#lib/design/tokens.ts';
	import { aromaFamilies, type Aroma } from '#lib/domain/aromas.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
	let backdrop = $state<HTMLElement>();

	let otherSheet = $state<BottomSheet>();
	let otherText = $state('');

	function toggle(aroma: Aroma, origin: HTMLElement) {
		if (!draft?.aromas.includes(aroma.id)) spread(aroma.colorHex, origin);
		editor.toggleAroma(aroma.id);
	}
	function addOther() {
		editor.addCustomAroma(otherText);
		otherText = '';
		otherSheet?.close();
	}

	/** L'arôme se répand depuis son mot, comme une goutte sur le papier, puis s'efface. */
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
		<div class="backdrop" bind:this={backdrop}></div>
		<header><TastingHeader main="Les arômes" sub="ce que le verre te rappelle" /></header>
		{#each aromaFamilies as family (family.label)}
			<div class="family" role="group" aria-label={family.label}>
				<h2>{family.label}</h2>
				<div class={['tiles', { large: family.aromas.length === 3 }]}>
					{#each family.aromas as aroma (aroma.id)}
						<AromaTile
							{...aroma}
							isChosen={draft.aromas.includes(aroma.id)}
							ontoggle={(origin) => toggle(aroma, origin)}
						/>
					{/each}
					{#if family === aromaFamilies.at(-1)}
						{#each draft.customAromas as label (label)}
							<AromaTile {label} colorHex={customColor(label)} isChosen ontoggle={() => editor.removeCustomAroma(label)} />
						{/each}
						<button class="other" onclick={() => otherSheet?.open()}>
							<span><Icon name="plus" size={28} /></span>
							Écrire
						</button>
					{/if}
				</div>
			</div>
		{/each}
		<div class="footer"><TastingFooter /></div>
	</div>
	<BottomSheet bind:this={otherSheet} title="Un autre arôme">
		<form
			onsubmit={(event) => {
				event.preventDefault();
				addOther();
			}}
		>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				type="text"
				bind:value={otherText}
				aria-label="Ton arôme"
				placeholder="Miel, cuir, truffe…"
				maxlength="24"
				autocomplete="off"
				enterkeyhint="done"
				autofocus
			/>
			<button class="button" type="submit" disabled={!otherText.trim()}>Ajouter</button>
		</form>
	</BottomSheet>
{/if}

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-height: calc(100svh - var(--bottom-height));
		--color-paper: var(--studio);
		background: var(--studio);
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
	/* Les familles en intertitres de fiche : un filet, puis le mot. */
	h2 {
		margin-bottom: 4px;
		padding-top: 7px;
		border-top: 1px solid var(--grey-3);
		font: italic 800 14px/1.2 var(--font-ui);
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}
	.tiles {
		--icon-size: clamp(48px, 14.500vw, 62px);
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 6px 4px;
		margin-inline: -10px;
	}
	.tiles.large {
		--icon-size: clamp(58px, 18.500vw, 80px);
		grid-template-columns: repeat(3, 1fr);
	}
	.other {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 7px;
		padding: 5px 0;
		font-size: 13px;
		font-weight: 600;
		line-height: 1.1;
	}
	.other span {
		display: grid;
		place-items: center;
		width: var(--icon-size);
		aspect-ratio: 1;
		border-radius: 50%;
		border: 2px dashed var(--color-wine);
		color: var(--color-wine);
	}
	form {
		display: grid;
		gap: 22px;
		padding: 10px var(--gutter) 34px;
	}
	input {
		width: 100%;
		padding: 6px 0;
		border: 0;
		border-bottom: 2px solid var(--color-wine);
		border-radius: 0;
		outline: 0;
		background: none;
		font: 400 38px/1.2 var(--font-display);
		letter-spacing: -0.025em;
	}
	input::placeholder {
		color: var(--grey-text);
	}
	.footer {
		position: relative;
		padding: 10px var(--gutter) 30px;
	}
</style>
