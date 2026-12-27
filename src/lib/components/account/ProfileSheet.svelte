<script lang="ts">
	import { cleanUsername, type Profile } from '#lib/domain/profile.ts';
	import { shrinkPhoto } from '#lib/photo.ts';
	import { goto } from '$app/navigation';
	import { link } from '#lib/paths.ts';
	import { sessionState } from '#lib/state/session.svelte.ts';
	import { profileState } from '#lib/state/profile.svelte.ts';
	import Avatar from '../Avatar.svelte';
	import BottomSheet from '../BottomSheet.svelte';

	/** Mes informations, à remplir quand on veut. Elles restent sur ce téléphone. */
	let sheet: BottomSheet;
	let draft = $state<Profile>({ ...profileState.current });
	let problem = $state('');

	const fields = [
		{ key: 'name', label: 'Nom', example: 'Camille Dupont', autocomplete: 'name' },
		{ key: 'username', label: 'Pseudo', example: 'camille.d', autocomplete: 'username' },
		{ key: 'city', label: 'Ville', example: 'Paris', autocomplete: 'address-level2' }
	] as const;

	export function open() {
		draft = { ...profileState.current };
		problem = '';
		sheet.open();
	}
	/** Vers le portail : pour partir, ou pour se créer enfin un compte. */
	function leave(close: () => void) {
		sessionState.signOut();
		close();
		goto(link('/bienvenue'));
	}
	async function pickPhoto(input: HTMLInputElement) {
		const [file] = input.files ?? [];
		input.value = '';
		if (!file) return;
		try {
			draft.photo = await shrinkPhoto(file, 400);
			problem = '';
		} catch {
			problem = 'Cette photo ne s’ouvre pas. Choisis une image JPEG ou PNG.';
		}
	}
	function save(event: SubmitEvent, close: () => void) {
		event.preventDefault();
		const isKept = profileState.save({
			...draft,
			name: draft.name.trim(),
			city: draft.city.trim(),
			username: cleanUsername(draft.username)
		});
		if (isKept) close();
		else problem = 'Ce téléphone manque de place : ton profil sera oublié à la fermeture de l’app.';
	}
</script>

<BottomSheet bind:this={sheet} title="Mes infos">
	{#snippet children(close)}
		<form onsubmit={(event) => save(event, close)}>
			<label class="photo">
				<Avatar name={draft.name || 'Toi'} photo={draft.photo} size={76} />
				<span>{draft.photo ? 'Changer la photo' : 'Ajouter une photo'}</span>
				<input class="visually-hidden" type="file" accept="image/*" onchange={(event) => pickPhoto(event.currentTarget)} />
			</label>
			{#each fields as { key, label, example, autocomplete } (key)}
				<label class="field">
					<span>{label}</span>
					<input
						bind:value={draft[key]}
						placeholder={example}
						{autocomplete}
						maxlength="40"
						autocapitalize={key === 'username' ? 'none' : 'words'}
						spellcheck="false"
					/>
				</label>
			{/each}
			{#if problem}<p role="alert">{problem}</p>{/if}
			<button>Enregistrer</button>
			<button type="button" class="leave" onclick={() => leave(close)}>{sessionState.current === 'member' ? 'Me déconnecter' : 'Créer mon compte'}</button>
		</form>
	{/snippet}
</BottomSheet>

<style>
	form {
		display: grid;
		gap: 20px;
		padding: 4px var(--gutter) 28px;
		overflow-y: auto;
	}
	.photo {
		display: flex;
		align-items: center;
		gap: 18px;
		font-weight: 700;
		color: var(--accent);
		cursor: pointer;
	}
	.photo:focus-within {
		outline: 3px solid var(--color-terracotta);
		outline-offset: 4px;
	}
	.field span {
		display: block;
		font-size: 14px;
		font-weight: 700;
	}
	/* On écrit dans la typo des étiquettes, comme sur une fiche de vin. */
	.field input {
		width: 100%;
		min-height: 48px;
		padding: 4px 0;
		border: 0;
		border-bottom: 2px solid var(--color-grey);
		border-radius: 0;
		background: none;
		font: 400 25px/1.3 var(--font-display);
		letter-spacing: -0.015em;
	}
	.field input:focus {
		outline: 0;
		border-color: var(--accent);
	}
	::placeholder {
		color: #766a64;
		opacity: 1;
	}
	p {
		font-weight: 700;
		color: var(--accent);
	}
	button {
		min-height: 56px;
		border-radius: 28px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
	.leave {
		min-height: 44px;
		margin-top: -8px;
		background: none;
		color: var(--accent);
	}
</style>
