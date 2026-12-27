<script lang="ts">
	import { noteToWine } from '#lib/domain/notebook.ts';
	import { emptyIdentity, type WineIdentity } from '#lib/domain/tasting-note.ts';
	import { suggestAppellations, suggestGrapes } from '#lib/domain/terroirs.ts';
	import type { Wine, WineType } from '#lib/domain/wine.ts';
	import { shrinkPhoto } from '#lib/photo.ts';
	import { createId } from '#lib/state/create-id.ts';
	import BottomSheet from '../BottomSheet.svelte';
	import ChoiceSheet from '../ChoiceSheet.svelte';
	import RegionPicker from '../RegionPicker.svelte';

	/** L'étiquette d'un vin que l'hôte va servir, avec sa photo. */
	let { onsave }: { onsave: (wine: Wine) => void } = $props();

	const types: { id: WineType; label: string }[] = [
		{ id: 'red', label: 'Rouge' },
		{ id: 'white', label: 'Blanc' },
		{ id: 'sparkling', label: 'Bulles' }
	];
	let sheet = $state<BottomSheet>();
	let appellationSheet = $state<ChoiceSheet>();
	let grapeSheet = $state<ChoiceSheet>();
	let id = $state('');
	let type = $state<WineType>('red');
	let identity = $state.raw<WineIdentity>(emptyIdentity);
	let grapes = $state.raw<string[]>([]);
	let error = $state('');
	let isReadingPhoto = $state(false);
	const color = $derived(type === 'red' ? 'red' : 'white');
	const edit = (patch: Partial<WineIdentity>) => (identity = { ...identity, ...patch });

	export function open(wine?: Wine) {
		id = wine?.id ?? `w-${createId()}`;
		type = wine?.type ?? 'red';
		grapes = wine?.grapes.map(({ name }) => name) ?? [];
		identity = {
			...emptyIdentity,
			region: wine?.region ?? '',
			appellation: wine?.appellation ?? '',
			estate: wine?.estate ?? '',
			vintage: String(wine?.vintage ?? ''),
			photo: wine?.imagePath ?? ''
		};
		error = '';
		sheet?.open();
	}
	async function pickPhoto(input: HTMLInputElement) {
		const [file] = input.files ?? [];
		input.value = '';
		if (!file) return;
		isReadingPhoto = true;
		try {
			edit({ photo: await shrinkPhoto(file) });
			error = '';
		} catch {
			error = 'Cette image ne s’ouvre pas. Choisis une photo JPEG ou PNG.';
		}
		isReadingPhoto = false;
	}
	function save(event: SubmitEvent) {
		event.preventDefault();
		if (!identity.appellation && !identity.estate.trim()) {
			error = 'Indique au moins l’appellation ou le domaine.';
			return;
		}
		const wine = noteToWine({ id, color, identity: { ...identity, grape: grapes.join(', ') } });
		if (identity.vintage && !wine.vintage) {
			error = 'Écris le millésime en quatre chiffres, comme 2022.';
			return;
		}
		onsave({ ...wine, type });
		sheet?.close();
	}
</script>

<BottomSheet bind:this={sheet} title="Un vin à servir">
	<form onsubmit={save}>
		<div class="strip" role="radiogroup" aria-label="Type de vin">
			{#each types as option (option.id)}
				<button type="button" role="radio" aria-checked={type === option.id} onclick={() => (type = option.id)}>{option.label}</button>
			{/each}
		</div>
		<label class="photo">
			{#if identity.photo}<img src={identity.photo} alt="La bouteille" />{/if}
			<span>{isReadingPhoto ? 'Préparation de la photo…' : identity.photo ? 'Changer la photo' : 'Ajouter la photo'}</span>
			<input class="visually-hidden" type="file" accept="image/*" aria-label="Photo de la bouteille" onchange={(event) => pickPhoto(event.currentTarget)} />
		</label>
		<RegionPicker value={identity.region} onchange={(region) => edit({ region })} />
		<div class="field">
			<span aria-hidden="true">Appellation</span>
			<button type="button" aria-haspopup="dialog" aria-label="Appellation" onclick={() => appellationSheet?.open()}>
				{#if identity.appellation}{identity.appellation}{:else}<i>Choisir ou écrire</i>{/if}
			</button>
		</div>
		<div class="field">
			<span aria-hidden="true">Cépages, le dominant en premier</span>
			<button type="button" aria-haspopup="dialog" aria-label="Cépages" onclick={() => grapeSheet?.open()}>
				{#if grapes.length}{grapes.join(', ')}{:else}<i>Choisir ou écrire</i>{/if}
			</button>
		</div>
		<label class="field">
			<span>Domaine</span>
			<input type="text" maxlength="80" autocomplete="off" value={identity.estate} oninput={(event) => edit({ estate: event.currentTarget.value })} />
		</label>
		<label class="field">
			<span>Millésime</span>
			<input type="text" inputmode="numeric" maxlength="4" autocomplete="off" value={identity.vintage} oninput={(event) => edit({ vintage: event.currentTarget.value })} />
		</label>
		{#if error}<p role="alert">{error}</p>{/if}
		<button class="button save" type="submit" disabled={isReadingPhoto}>Mettre au programme</button>
	</form>
</BottomSheet>
<ChoiceSheet
	bind:this={appellationSheet}
	title="L’appellation"
	groups={suggestAppellations(identity.region)}
	selected={identity.appellation ? [identity.appellation] : []}
	onchange={([appellation = '']) => edit({ appellation })}
/>
<ChoiceSheet
	bind:this={grapeSheet}
	title="Les cépages"
	groups={suggestGrapes(identity.region, color)}
	selected={grapes}
	isMultiple
	onchange={(names) => (grapes = names)}
/>

<style>
	form {
		display: grid;
		gap: 22px;
		padding: 6px var(--gutter) 30px;
		overflow: hidden auto;
	}
	form > :global(*) {
		min-width: 0;
	}
	/* La photo : une grande case coupée en biais. L'anneau de focus reste hors de la forme. */
	.photo {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 18px;
		min-height: 84px;
		padding: 10px 24px;
		font-weight: 800;
		cursor: pointer;
	}
	.photo::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--grey-1);
		clip-path: polygon(16px 0, 100% 0, calc(100% - 16px) 100%, 0 100%);
	}
	.photo:focus-within {
		outline: 3px solid var(--color-ink);
		outline-offset: 2px;
	}
	img {
		width: 72px;
		height: 120px;
		object-fit: contain;
	}
	.field span {
		display: block;
		font-size: 13px;
		font-weight: 600;
		color: var(--grey-text);
	}
	.field :is(input, button) {
		display: block;
		width: 100%;
		min-height: 48px;
		padding: 4px 0;
		border: 0;
		border-bottom: 1px solid var(--grey-3);
		border-radius: 0;
		background: none;
		font: 400 26px/1.3 var(--font-display);
		letter-spacing: -0.015em;
		text-align: left;
		overflow-wrap: anywhere;
	}
	.field input:focus {
		outline: 0;
		border-bottom: 3px solid var(--color-ink);
	}
	.field i {
		font: italic 400 21px/1.3 var(--font-accent);
		color: var(--grey-text);
	}
	p {
		padding-left: 14px;
		border-left: 4px solid var(--color-wine);
		font-weight: 700;
		color: var(--accent-text);
	}
	.save {
		width: 100%;
	}
</style>
