<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import BottleStage from '#lib/components/BottleStage.svelte';
	import LivingGradient from '#lib/components/LivingGradient.svelte';
	import { findProblem, minPasswordLength } from '#lib/domain/credentials.ts';
	import { findWine } from '#lib/domain/tasted-wines.ts';
	import { link } from '#lib/paths.ts';
	import { shrinkPhoto } from '#lib/photo.ts';
	import { sessionState } from '#lib/state/session.svelte.ts';

	/** La porte de l'app : créer son compte, ou se reconnecter. Le dégradé et le nom sont ceux du logo. */
	const bottles = ['cheverny', 'creisses', 'bandol'].flatMap((id) => findWine(id) ?? []);

	let isNew = $state(!sessionState.account);
	let username = $state('');
	let password = $state('');
	let photo = $state('');
	let isShown = $state(false);
	let isBusy = $state(false);
	let problem = $state('');

	/** La page demandée avant le portail, si elle est bien dans l'app. */
	const wanted = $derived.by(() => {
		const path = page.url.searchParams.get('vers') ?? '';
		return /^\/(?![/\\])/.test(path) ? path : '/actus';
	});

	function change(next: boolean) {
		isNew = next;
		problem = password = '';
	}
	async function pickPhoto(input: HTMLInputElement) {
		const [file] = input.files ?? [];
		input.value = '';
		if (!file) return;
		try {
			photo = await shrinkPhoto(file, 400);
			problem = '';
		} catch {
			problem = 'Cette photo ne s’ouvre pas. Choisis une image JPEG ou PNG.';
		}
	}
	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (isBusy) return;
		problem = '';
		if (isNew) problem = findProblem(username, password) ?? '';
		if (!problem && !sessionState.canProtect) problem = 'Ouvre l’app par son adresse https : ton navigateur ne protège pas un mot de passe ici.';
		if (problem) return;
		isBusy = true;
		try {
			if (isNew) {
				const isKept = await sessionState.create(username, password, photo);
				if (isKept) await goto(link('/bienvenue/amis'));
				else problem = 'Ce téléphone manque de place : ton compte sera oublié à la fermeture de l’app.';
			} else if (await sessionState.signIn(username, password)) await goto(link(wanted));
			else problem = 'Ce nom et ce mot de passe ne correspondent pas à un compte de ce téléphone.';
		} finally {
			isBusy = false;
		}
	}
	function enter() {
		sessionState.enterAsGuest();
		goto(link(wanted));
	}
</script>

<svelte:head><title>Bienvenue | Di.Vinalisa</title></svelte:head>

<div class="portal">
	<LivingGradient palette={['#7F2828', '#C99A92', '#651B1B', '#B66A63', '#4B1010']} />
	<div class="hero">
		<h1>Di.Vinalisa</h1>
		<p>Ton carnet de dégustation</p>
		<div class="bottles" aria-hidden="true">
			{#each bottles as wine, index (wine.id)}<div style:--order={index}><BottleStage {wine} /></div>{/each}
		</div>
	</div>
	<form class="on-paper" onsubmit={submit} novalidate>
		<h2>{isNew ? 'Crée ton compte' : 'Heureux de te revoir'}</h2>
		<div class="who">
			{#if isNew}
				<label class="photo">
					<Avatar name={username || 'Toi'} {photo} size={66} />
					<span>{photo ? 'Changer' : 'Photo'}</span>
					<input class="visually-hidden" type="file" accept="image/*" aria-label="Ma photo" onchange={(event) => pickPhoto(event.currentTarget)} />
				</label>
			{/if}
			<label class="field">
				<span>Nom d’utilisateur</span>
				<input bind:value={username} autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="camille.d" />
			</label>
		</div>
		<div class="field">
			<label for="password">Mot de passe</label>
			<div class="secret">
				<input
					id="password"
					type={isShown ? 'text' : 'password'}
					bind:value={password}
					autocomplete={isNew ? 'new-password' : 'current-password'}
					autocapitalize="none"
					spellcheck="false"
					placeholder={isNew ? `${minPasswordLength} caractères au moins` : ''}
				/>
				<button type="button" aria-pressed={isShown} onclick={() => (isShown = !isShown)}>{isShown ? 'Masquer' : 'Afficher'}</button>
			</div>
		</div>
		{#if problem}<p role="alert">{problem}</p>{/if}
		<button class="main" disabled={isBusy}>{isNew ? 'Créer mon compte' : 'Me connecter'}</button>
		<div class="other">
			<button type="button" onclick={() => change(!isNew)}>{isNew ? 'J’ai déjà un compte' : 'Créer un autre compte'}</button>
			<button type="button" onclick={enter}>Entrer sans compte</button>
		</div>
		<p class="note">
			{isNew && sessionState.account ? 'Un nouveau compte remplace celui de ce téléphone. Tes notes restent.' : 'Ton compte reste sur ce téléphone, rien n’est envoyé.'}
		</p>
	</form>
</div>

<style>
	.portal {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		margin-bottom: calc(-1 * var(--bottom-height));
		overflow: hidden;
	}
	.hero {
		position: relative;
		flex: 1;
		min-height: 176px;
		padding: calc(40px + env(safe-area-inset-top)) var(--gutter) 0;
		color: #fff;
		text-align: center;
	}
	h1 {
		font: 400 clamp(56px, 18.5vw, 84px)/0.95 var(--font-display);
		letter-spacing: -0.055em;
		animation: rise var(--motion-reveal) var(--motion-ease-out) both;
	}
	.hero p {
		margin-top: 8px;
		font: italic 400 23px/1.2 var(--font-accent);
		animation: rise var(--motion-reveal) 120ms var(--motion-ease-out) both;
	}
	/* Les bouteilles montent derrière la feuille, qui en cache le bas. */
	.bottles {
		position: absolute;
		inset: 186px 0 -150px;
		display: flex;
		justify-content: center;
		gap: 7%;
	}
	.bottles div {
		height: 100%;
		min-height: 330px;
		animation: rise var(--motion-reveal) calc(200ms + var(--order) * 110ms) var(--motion-ease-out) both;
	}
	.bottles div:nth-child(2) {
		margin-top: -22px;
	}
	form {
		position: relative;
		z-index: 1;
		display: grid;
		gap: 16px;
		margin-top: -26px;
		padding: 48px var(--gutter) calc(18px + env(safe-area-inset-bottom));
		clip-path: polygon(0 26px, 100% 0, 100% 100%, 0 100%);
	}
	h2 {
		font-size: 34px;
		letter-spacing: -0.04em;
		color: var(--title);
	}
	.who {
		display: flex;
		align-items: flex-end;
		gap: 18px;
	}
	.photo {
		display: grid;
		justify-items: center;
		gap: 3px;
		font-size: 14px;
		font-weight: 700;
		color: var(--accent);
		cursor: pointer;
	}
	.photo:focus-within {
		outline: 3px solid var(--color-terracotta);
		outline-offset: 4px;
	}
	.field {
		flex: 1;
		min-width: 0;
		font-size: 14px;
		font-weight: 700;
	}
	.field input {
		width: 100%;
		min-height: 46px;
		padding: 2px 0;
		border: 0;
		border-bottom: 2px solid var(--color-grey);
		border-radius: 0;
		background: none;
		font: 400 24px/1.3 var(--font-display);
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
	.secret {
		position: relative;
	}
	.secret input {
		padding-right: 84px;
	}
	.secret button {
		position: absolute;
		right: 0;
		bottom: 1px;
		min-height: 44px;
		padding-left: 12px;
		color: var(--accent);
		font-weight: 700;
	}
	[role='alert'] {
		font-weight: 700;
		line-height: 1.3;
		color: var(--accent);
	}
	.main {
		min-height: 56px;
		border-radius: 28px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
	.main:disabled {
		opacity: 0.6;
	}
	.other {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin-block: -8px -10px;
	}
	.other button {
		min-height: 44px;
		font-weight: 700;
		color: var(--accent);
	}
	.note {
		font-size: 13.5px;
		font-weight: 500;
		text-align: center;
		color: var(--text-soft);
	}
	@media (max-height: 740px) {
		.hero {
			padding-top: calc(26px + env(safe-area-inset-top));
		}
		.bottles {
			display: none;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(46px);
		}
	}
</style>
