<script lang="ts">
	import { profileState } from '#lib/state/profile.svelte.ts';
	import Avatar from '../Avatar.svelte';
	import Icon from '../Icon.svelte';
	import ProfileSheet from './ProfileSheet.svelte';

	/** Qui je suis, et mes trois chiffres. Chacun mène à ce qu'il compte. */
	let { stats }: { stats: readonly { count: number; label: string; href: string }[] } = $props();

	const profile = $derived(profileState.current);
	const isEmpty = $derived(!profile.name && !profile.username);
	const line = $derived([profile.username && `@${profile.username}`, profile.city].filter(Boolean).join(', '));
	let sheet: ProfileSheet;
</script>

<section aria-label="Mes infos personnelles">
	<button class="person" onclick={() => sheet.open()}>
		<Avatar name={profile.name || 'Toi'} photo={profile.photo} size={84} />
		<span class="words">
			<strong>{profile.name || (profile.username ? `@${profile.username}` : 'Toi')}</strong>
			<span>{isEmpty ? 'Ajoute ton pseudo et ta photo' : line || 'Ajoute ton pseudo'}</span>
		</span>
		<span class="edit"><Icon name="edit" size={20} /><span class="visually-hidden">Modifier mes infos</span></span>
	</button>
	<ul>
		{#each stats as { count, label, href } (label)}
			<li><a {href}><b>{count}</b><span>{label}</span></a></li>
		{/each}
	</ul>
</section>
<ProfileSheet bind:this={sheet} />

<style>
	section {
		padding: 22px var(--gutter) 0;
	}
	.person {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 16px;
		width: 100%;
		text-align: left;
	}
	.words {
		display: grid;
		gap: 5px;
		min-width: 0;
	}
	strong {
		font: 400 34px/1 var(--font-display);
		letter-spacing: -0.035em;
		overflow-wrap: anywhere;
	}
	.words span {
		font: italic 400 18px/1.15 var(--font-accent);
		overflow-wrap: anywhere;
	}
	.edit {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--veil);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		margin-top: 24px;
	}
	li + li {
		border-left: 1px solid var(--rule);
	}
	a {
		display: grid;
		justify-items: center;
		gap: 5px;
		padding-block: 4px;
	}
	b {
		font: 400 44px/0.9 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
	}
	a span {
		font-size: 14px;
		font-weight: 600;
	}
</style>
