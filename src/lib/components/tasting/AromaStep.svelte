<script lang="ts">
	import { tick } from 'svelte';
	import { slide } from 'svelte/transition';
	import AromaIcon from '#lib/components/AromaIcon.svelte';
	import AromaTile from '#lib/components/AromaTile.svelte';
	import BottomSheet from '#lib/components/BottomSheet.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PageMood from '#lib/components/PageMood.svelte';
	import TastingFooter from '#lib/components/TastingFooter.svelte';
	import TastingHeader from '#lib/components/TastingHeader.svelte';
	import { motion } from '#lib/design/tokens.ts';
	import { aromaFamiliesOf, otherAromas } from '#lib/domain/aromas.ts';
	import type { NoteEditor } from '#lib/state/note-editor.ts';

	let { editor }: { editor: NoteEditor } = $props();
	const draft = $derived(editor.current);
	const uid = $props.id();

	let openLabel = $state('');
	const families = $derived(
		draft
			? aromaFamiliesOf(draft.color).map((family) => ({
					...family,
					isOpen: openLabel === family.label,
					chosen: family.aromas.filter(({ id }) => draft.aromas.includes(id))
				}))
			: []
	);
	let list = $state<HTMLElement>();
	let release: ReturnType<typeof setTimeout>;
	let otherSheet = $state<BottomSheet>();
	let otherText = $state('');

	const unfold = (node: Element) =>
		slide(node, { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : motion.base });

	/** Une seule catégorie ouverte. Celle qui se referme plus haut ne fait pas filer le titre touché. */
	async function toggleFamily(label: string, title: HTMLElement) {
		const before = title.getBoundingClientRect().top;
		openLabel = openLabel === label ? '' : label;
		// En bas de liste, la page garde sa longueur le temps que la catégorie se déplie.
		if (openLabel && list) list.style.minHeight = `${list.offsetHeight}px`;
		clearTimeout(release);
		release = setTimeout(() => list?.style.removeProperty('min-height'), motion.base + 60);
		await tick();
		scrollBy({ top: title.getBoundingClientRect().top - before, behavior: 'instant' });
	}
	function addOther() {
		editor.addCustomAroma(otherText);
		otherText = '';
		otherSheet?.close();
	}
</script>

<svelte:head><title>Les arômes | Di.Vinalisa</title></svelte:head>

{#if draft}
<PageMood universe="tasting">
	<div class="screen">
		<header><TastingHeader main="Les arômes" sub="ce que le verre te rappelle" /></header>
		<div class="families" bind:this={list}>
			{#each families as { label, aromas, isOpen, chosen }, index (label)}
				<h2>
					<button aria-expanded={isOpen} aria-controls="{uid}-{index}" onclick={(event) => toggleFamily(label, event.currentTarget)}>
						<span>{label}</span>
						{#if chosen.length && !isOpen}
							<span class="chosen">
								{#each chosen.slice(0, 4) as { id } (id)}<i><AromaIcon {id} /></i>{/each}
								<b class="visually-hidden">, {chosen.map(({ label }) => label).join(', ')}</b>
							</span>
						{/if}
						<span class={['sign', { open: isOpen }]}><Icon name="plus" size={26} /></span>
					</button>
				</h2>
				<div id="{uid}-{index}" role="group" aria-label={label} hidden={!isOpen}>
					{#if isOpen}
						<div class="tiles" in:unfold>
							{#each aromas as aroma (aroma.id)}
								<AromaTile {...aroma} isChosen={draft.aromas.includes(aroma.id)} ontoggle={() => editor.toggleAroma(aroma.id)} />
							{/each}
						</div>
					{/if}
				</div>
			{/each}
			<h2><button aria-haspopup="dialog" onclick={() => otherSheet?.open()}><span>Un autre arôme</span><span class="sign"><Icon name="edit" size={24} /></span></button></h2>
			<div class="tiles">
				{#each otherAromas(draft.aromas, draft.color) as aroma (aroma.id)}
					<AromaTile {...aroma} isChosen ontoggle={() => editor.toggleAroma(aroma.id)} />
				{/each}
				{#each draft.customAromas as label (label)}
					<AromaTile {label} isChosen ontoggle={() => editor.removeCustomAroma(label)} />
				{/each}
			</div>
		</div>
		<div class="footer"><TastingFooter /></div>
	</div>
</PageMood>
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
				placeholder="Goudron, encre…"
				maxlength="24"
				autocomplete="off"
				enterkeyhint="done"
				autofocus
			/>
			<button type="submit" disabled={!otherText.trim()}>Ajouter</button>
		</form>
	</BottomSheet>
{/if}

<style>
	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: calc(100svh - var(--bottom-height));
		/* Le défilement est tenu à la main, voir toggleFamily. */
		overflow-anchor: none;
	}
	header {
		position: relative;
		padding: calc(18px + env(safe-area-inset-top)) var(--gutter) 18px;
	}
	.families {
		position: relative;
		flex: 1;
		padding-inline: var(--gutter);
	}
	h2 {
		border-top: 1px solid var(--rule);
	}
	h2 button {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		min-height: 58px;
		text-align: left;
		font: 400 29px/1.05 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--title);
	}
	h2 button > span:first-child {
		flex: 1;
	}
	.chosen {
		display: flex;
		gap: 7px;
		color: var(--color-ink);
	}
	.chosen i {
		width: 26px;
		height: 26px;
	}
	.sign {
		display: grid;
		transition: rotate var(--motion-base) var(--motion-ease-out);
	}
	.sign.open {
		rotate: 135deg;
	}
	.tiles {
		--icon-size: 58px;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 14px 4px;
		margin-inline: -8px;
	}
	.tiles:not(:empty) {
		padding: 10px 0 26px;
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
		border-bottom: 2px solid var(--accent);
		border-radius: 0;
		outline: 0;
		background: none;
		font: 400 38px/1.2 var(--font-display);
		letter-spacing: -0.025em;
	}
	input::placeholder {
		color: #8d817b;
	}
	form button {
		min-height: 52px;
		border-radius: 26px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
	form button:disabled {
		background: var(--color-grey);
		color: currentColor;
	}
	.footer {
		position: relative;
		padding: 10px var(--gutter) 30px;
	}
</style>
