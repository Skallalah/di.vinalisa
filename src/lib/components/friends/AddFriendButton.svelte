<script lang="ts">
	import type { Person } from '#lib/domain/friends.ts';
	import { friendsState } from '#lib/state/friends.svelte.ts';
	import Icon from '../Icon.svelte';

	/** Ajouter une personne à mes amis, ou l'en retirer. */
	let { person }: { person: Pick<Person, 'slug' | 'name'> } = $props();
	const isFriend = $derived(friendsState.has(person.slug));
</script>

<button
	class={{ friend: isFriend }}
	aria-label={isFriend ? `Retirer ${person.name} de mes amis` : `Ajouter ${person.name}`}
	onclick={() => friendsState.toggle(person.slug)}
>
	<Icon name={isFriend ? 'check' : 'plus'} size={18} />{isFriend ? 'Ami' : 'Ajouter'}
</button>

<style>
	button {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 44px;
		padding-inline: 14px 18px;
		border-radius: 22px;
		border: 1.5px solid var(--color-wine);
		background: var(--color-wine);
		color: #fff;
		font-size: 15px;
		font-weight: 700;
		transition: scale var(--motion-base) var(--motion-spring), background-color var(--motion-base), color var(--motion-base);
	}
	button:active {
		scale: 0.94;
	}
	.friend {
		background: transparent;
		color: var(--color-wine);
	}
</style>
