<script lang="ts">
	import type { SuggestionGroup } from '#lib/domain/terroirs.ts';
	import BottomSheet from './BottomSheet.svelte';

	/** Choisir parmi des propositions, ou écrire la sienne. Plusieurs choix avec `isMultiple`. */
	let {
		title,
		groups,
		selected,
		isMultiple = false,
		onchange
	}: {
		title: string;
		groups: readonly SuggestionGroup[];
		selected: readonly string[];
		isMultiple?: boolean;
		onchange: (selected: string[]) => void;
	} = $props();

	let sheet: BottomSheet;
	let query = $state('');

	const toKey = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[-’' ]+/g, ' ').trim().toLowerCase();
	const search = $derived(toKey(query));
	const matches = $derived(
		groups
			.map(({ label, options }) => ({ label, options: options.filter((option) => toKey(option).includes(search)) }))
			.filter(({ options }) => options.length)
	);
	const isNew = $derived(search && !groups.some(({ options }) => options.some((option) => toKey(option) === search)));

	export function open() {
		query = '';
		sheet.open();
	}
	function pick(option: string) {
		const isPicked = selected.includes(option);
		if (isMultiple) onchange(isPicked ? selected.filter((other) => other !== option) : [...selected, option]);
		else {
			onchange(isPicked ? [] : [option]);
			sheet.close();
		}
		query = '';
	}
	const pickNew = () => pick(query.trim().replaceAll(',', ' '));
</script>

<BottomSheet bind:this={sheet} {title}>
	{#snippet children(close)}
		<form
			onsubmit={(event) => {
				event.preventDefault();
				if (isNew) pickNew();
				else if (search && matches.length) pick(matches[0].options[0]);
			}}
		>
			<input
				type="search"
				bind:value={query}
				placeholder="Chercher ou écrire"
				aria-label="Chercher ou écrire"
				maxlength="60"
				autocomplete="off"
				enterkeyhint="done"
			/>
		</form>
		{#if isMultiple && selected.length}
			<ul class="picked" aria-label="Choisis">
				{#each selected as option (option)}
					<li><button onclick={() => pick(option)} aria-label="Retirer {option}">{option}<i aria-hidden="true">×</i></button></li>
				{/each}
			</ul>
		{/if}
		<div class="options">
			{#if isNew}<button class="new" onclick={pickNew}>Ajouter « {query.trim()} »</button>{/if}
			{#each matches as { label, options } (label)}
				<div role="group" aria-label={label}>
					<h3>{label}</h3>
					{#each options as option (option)}
						<button aria-pressed={selected.includes(option)} onclick={() => pick(option)}>{option}</button>
					{/each}
				</div>
			{/each}
		</div>
		{#if isMultiple}<div class="done"><button class="button" onclick={close}>Terminé</button></div>{/if}
	{/snippet}
</BottomSheet>

<style>
	form {
		padding: 0 var(--gutter) 8px;
	}
	input {
		appearance: none;
		width: 100%;
		height: 50px;
		border: 0;
		border-bottom: 2px solid var(--color-ink);
		border-radius: 0;
		background: none;
		font: 400 24px/1.2 var(--font-display);
	}
	input::placeholder {
		color: var(--grey-text);
		opacity: 1;
	}
	.picked {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		padding: 6px var(--gutter);
	}
	.picked button {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding-inline: 20px 16px;
		position: relative;
		isolation: isolate;
		color: #fff;
		font-weight: 700;
		animation: pop var(--motion-base) var(--motion-spring);
	}
	/* La forme vit derrière le texte : l'anneau de focus n'est pas rogné. */
	.picked button::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--color-wine);
		clip-path: polygon(9px 0, 100% 0, calc(100% - 9px) 100%, 0 100%);
	}
	i {
		font: 400 22px/1 var(--font-ui);
	}
	.options {
		height: 58dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 4px var(--gutter) 30px;
		mask-image: linear-gradient(transparent, #000 14px, #000 calc(100% - 30px), transparent);
	}
	h3 {
		margin-top: 14px;
		padding: 10px 0 4px;
		border-top: 1px solid var(--grey-3);
		font: italic 800 14px/1.2 var(--font-ui);
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}
	.options button {
		position: relative;
		z-index: 0;
		display: block;
		width: 100%;
		min-height: 48px;
		text-align: left;
		font: 400 27px/1.15 var(--font-display);
		letter-spacing: -0.02em;
		transition:
			color var(--motion-fast),
			translate var(--motion-base) var(--motion-ease-out);
	}
	/* Le choix se couvre d'un parallélogramme bordeaux. */
	.options button::before {
		content: '';
		position: absolute;
		inset: 3px 4px 3px -14px;
		z-index: -1;
		background: var(--color-wine);
		transform: skewX(-12deg) scaleX(0);
		transform-origin: 0 50%;
		transition: transform var(--motion-base) var(--motion-ease-out);
	}
	.options [aria-pressed='true'] {
		color: #fff;
		translate: 8px 0;
	}
	.options [aria-pressed='true']::before {
		transform: skewX(-12deg);
	}
	.new {
		color: var(--accent-text);
	}
	.done {
		padding: 10px var(--gutter) 18px;
	}
	.done button {
		width: 100%;
	}
	@keyframes pop {
		from {
			scale: 0.6;
		}
	}
</style>
