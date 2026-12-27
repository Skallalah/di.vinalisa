<script lang="ts">
	import type { findFormat } from '#lib/domain/experience.ts';
	import { profileState } from '#lib/state/profile.svelte.ts';
	import Avatar from '../Avatar.svelte';
	import Icon from '../Icon.svelte';
	import ProfileSheet from './ProfileSheet.svelte';
	import { link } from '#lib/paths.ts';

	/** Qui je suis, mon niveau, et mes trois chiffres. Chacun mène à ce qu'il compte. */
	let { level, stats }: { level: ReturnType<typeof findFormat>; stats: readonly { count: number; label: string; href: string }[] } = $props();

	const profile = $derived(profileState.current);
	const isEmpty = $derived(!profile.name && !profile.username);
	const line = $derived([profile.username && `@${profile.username}`, profile.city].filter(Boolean).join(', '));
	let sheet: ProfileSheet;
</script>

<section aria-label="Mes infos personnelles">
	<div class="person">
		<Avatar name={profile.name || 'Toi'} photo={profile.photo} size={84} />
		<div class="words">
			<strong>{profile.name || (profile.username ? `@${profile.username}` : 'Toi')}</strong>
			<span>{isEmpty ? 'Ajoute ton pseudo et ta photo' : line || 'Ajoute ton pseudo'}</span>
		</div>
		<button aria-label="Modifier mes infos" onclick={() => sheet.open()}><Icon name="edit" size={20} /></button>
	</div>
	<a class="level" href={link('/compte/niveau')}>
		<span class="visually-hidden">Mon niveau : </span><b>{level.current.name}</b>
		<span class="bar"><i style:width="{level.progress * 100}%"></i></span>
		<Icon name="next" size={20} />
	</a>
	<ul>
		{#each stats as { count, label, href } (label)}
			<li><a href={link(href)}><strong>{count}</strong><span>{label}</span></a></li>
		{/each}
	</ul>
</section>
<ProfileSheet bind:this={sheet} />

<style>
	section {
		padding: 20px var(--gutter) 30px;
	}
	.person {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 16px;
	}
	.words {
		display: grid;
		gap: 5px;
		min-width: 0;
	}
	.words strong {
		font: 400 36px/1 var(--font-display);
		letter-spacing: -0.035em;
		overflow-wrap: anywhere;
	}
	.words span {
		font: italic 400 18px/1.15 var(--font-accent);
		overflow-wrap: anywhere;
	}
	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--veil);
	}
	.level {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 48px;
		margin-top: 12px;
		color: var(--accent);
	}
	.level b {
		font-size: 16px;
		font-weight: 800;
	}
	.bar {
		flex: 1;
		height: 7px;
		border-radius: 4px;
		overflow: hidden;
		background: var(--rule);
	}
	.bar i {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: linear-gradient(90deg, var(--color-wine), var(--color-terracotta));
	}
	ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		margin-top: 16px;
	}
	li + li {
		border-left: 1px solid var(--rule);
	}
	li a {
		display: grid;
		justify-items: center;
		gap: 5px;
		padding-block: 4px;
	}
	li strong {
		color: var(--accent);
		font: 400 44px/0.9 var(--font-display);
		letter-spacing: -0.04em;
		font-variant-numeric: lining-nums;
	}
	li span {
		font-size: 14px;
		font-weight: 600;
	}
</style>
