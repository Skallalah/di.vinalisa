<script lang="ts">
	import { people, searchPeople, type Person } from '#lib/domain/friends.ts';
	import { link } from '#lib/paths.ts';
	import { friendsState } from '#lib/state/friends.svelte.ts';
	import Avatar from '../Avatar.svelte';
	import AddFriendButton from './AddFriendButton.svelte';

	/** Chercher une personne, l'ajouter, ou inviter ses amis d'ailleurs. */
	let text = $state('');
	const found = $derived(searchPeople(text));
	const others = $derived(people.filter(({ slug }) => !friendsState.has(slug)));

	/** L'adresse du site, à partager. */
	const invitation = new URL(link('/'), location.origin).href;
	const facebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(invitation)}`;
	let notice = $state('');

	/** Instagram ne reçoit pas de lien depuis le web : on le copie, la personne le colle dans un message. */
	async function inviteOnInstagram() {
		window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener');
		try {
			await navigator.clipboard.writeText(invitation);
			notice = 'Lien copié. Colle-le dans un message Instagram.';
		} catch {
			notice = `Copie ce lien dans un message Instagram : ${invitation}`;
		}
	}
</script>

{#snippet rows(list: readonly Person[], label: string)}
	<ul aria-label={label}>
		{#each list as person (person.slug)}
			<li>
				<a href={link(`/compte/amis/${person.slug}`)}>
					<Avatar name={person.name} size={52} />
					<span><strong>{person.name}</strong><span>{person.wines.length} vins goûtés</span></span>
				</a>
				<AddFriendButton {person} />
			</li>
		{/each}
	</ul>
{/snippet}

<div class="finder">
	<input type="search" bind:value={text} aria-label="Chercher une personne" placeholder="Chercher une personne" autocomplete="off" enterkeyhint="search" />
	{#if text.trim()}
		{#if found.length}{@render rows(found, 'Personnes')}
		{:else}<p>Personne à ce nom. Envoie-lui une invitation.</p>{/if}
	{:else}
		{#if friendsState.current.length}{@render rows(friendsState.current, 'Mes amis')}{/if}
		{#if others.length}
			<h2>Tu les connais peut-être</h2>
			{@render rows(others, 'À ajouter')}
		{/if}
	{/if}
	<h2>Inviter mes amis</h2>
	<div class="invite">
		<a href={facebook} target="_blank" rel="noopener" aria-label="Inviter sur Facebook">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 21v-7.500h2.600l.5-3.200h-3.100V8.200c0-1 .4-1.700 1.800-1.700h1.500V3.700c-.6-.1-1.400-.2-2.300-.2-2.500 0-4.100 1.500-4.100 4.300v2.500H7.600v3.200h2.800V21" /></svg>Facebook
		</a>
		<button onclick={inviteOnInstagram} aria-label="Inviter sur Instagram">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500ZM12 8.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600ZM16.900 7h.1" /></svg>Instagram
		</button>
	</div>
	<p role="status">{notice}</p>
</div>

<style>
	.finder {
		padding: 0 var(--gutter) 34px;
	}
	input {
		width: 100%;
		min-height: 54px;
		margin-bottom: 14px;
		padding: 4px 0;
		border: 0;
		border-bottom: 2px solid var(--accent);
		border-radius: 0;
		background: none;
		-webkit-appearance: none;
		appearance: none;
		color: inherit;
		font: 400 27px/1.2 var(--font-display);
		letter-spacing: -0.02em;
	}
	input:focus {
		outline: 0;
		border-bottom-width: 3px;
	}
	::placeholder {
		color: #6f625b;
		opacity: 1;
	}
	li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding-block: 12px;
	}
	li + li {
		border-top: 1px solid var(--rule);
	}
	li a {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 14px;
		min-width: 0;
	}
	strong {
		display: block;
		font: 400 25px/1.05 var(--font-display);
		letter-spacing: -0.03em;
	}
	span span {
		font-size: 15px;
		font-weight: 600;
		color: var(--text-soft);
	}
	h2 {
		margin: 26px 0 8px;
		font: 800 21px/1.15 var(--font-ui);
		letter-spacing: -0.01em;
		color: var(--title);
	}
	p {
		font-weight: 600;
		line-height: 1.35;
	}
	.invite {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin-block: 14px 12px;
	}
	.invite > * {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 54px;
		border-radius: 27px;
		border: 1.5px solid var(--accent);
		color: var(--accent);
		font-weight: 700;
	}
	svg {
		width: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
