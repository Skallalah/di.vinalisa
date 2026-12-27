<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { logoPalette, universes } from '#lib/design/universes.ts';
	import { createDraft } from '#lib/domain/tasting-note.ts';
	import { link } from '#lib/paths.ts';
	import BrandTitle from './BrandTitle.svelte';
	import Icon from './Icon.svelte';
	import WineGlass from './WineGlass.svelte';

	/** Le cœur de l'app : le logo s'ouvre depuis le « + » et remplit l'écran. */
	let dialog: HTMLDialogElement;
	let isOpen = $state(false);
	let screen = $state({ width: 393, height: 800 });
	let titleHeight = $state(180);
	let choicesHeight = $state(300);

	const mood = { ...universes.tasting, palette: logoPalette, isDark: true };
	const { robe } = createDraft('red', '', '');
	/** Le verre se sert dans la place entre le titre et les choix. */
	const framing = $derived.by(() => {
		const room = screen.height - titleHeight - choicesHeight;
		const width = Math.max(120, Math.min(room * 0.58, screen.width * 0.5));
		return { x: 0.6, y: (titleHeight + room * 0.42) / screen.height, width };
	});

	const choices = [
		{ href: '/deguster', title: 'Noter un vin', text: 'Ta fiche, en quelques gestes' },
		{ href: '/soiree/rejoindre', title: 'Rejoindre une soirée', text: 'Des vins à l’aveugle, tes paris contre la table' },
		{ href: '/soiree/organiser', title: 'Organiser une soirée', text: 'Choisis les vins et mène la dégustation' }
	];

	export function open() {
		isOpen = true;
		dialog.showModal();
	}

	onNavigate(() => dialog.close());
</script>

<dialog bind:this={dialog} aria-label="Ajouter" onclose={() => (isOpen = false)}>
	{#if isOpen}
		<div class="sky" bind:clientWidth={screen.width} bind:clientHeight={screen.height}><WineGlass {robe} {mood} {framing} pourOnStart isInteractive={false} /></div>
		<i class="wave"></i><i class="wave late"></i>
		<div class="title" bind:clientHeight={titleHeight}><BrandTitle main="À toi" sub="de déguster" /></div>
		<nav aria-label="Que veux-tu faire ?" bind:offsetHeight={choicesHeight}>
			{#each choices as { href, title, text }, index (href)}
				<a href={link(href)} class={{ primary: index === 0 }} style:--at={index}>
					<strong>{title}</strong>
					<span>{text}</span>
				</a>
			{/each}
		</nav>
		<button aria-label="Fermer" onclick={() => dialog.close()}><Icon name="plus" size={30} /></button>
	{/if}
</dialog>

<style>
	dialog {
		/* Le centre du « + » : tout part de là. */
		--from: 50% calc(100% - var(--tab-bar-height) + 30px);
		width: min(100%, var(--page-width));
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0 auto;
		border: 0;
		background: none;
		color: #fff;
		overflow: clip;
	}
	dialog[open] {
		display: flex;
		flex-direction: column;
		animation: bloom 760ms var(--motion-ease-out);
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.55);
	}
	@keyframes bloom {
		from {
			clip-path: circle(33px at var(--from));
		}
		to {
			clip-path: circle(150% at var(--from));
		}
	}
	.sky {
		position: absolute;
		inset: 0;
	}
	.sky :global(i) {
		animation-duration: 9s;
	}
	/* Les couleurs du logo restent pures en haut ; sous les choix, un voile garde le blanc lisible. */
	.sky::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(rgb(60 10 12 / 0.24), transparent 30%, transparent 44%, rgb(50 8 10 / 0.6) 66%, rgb(40 6 8 / 0.8));
	}
	.wave {
		position: absolute;
		left: 50%;
		top: calc(100% - var(--tab-bar-height) + 30px);
		width: 66px;
		height: 66px;
		margin: -33px;
		border-radius: 50%;
		border: 1.5px solid #fff;
		opacity: 0;
		animation: ripple 1500ms 120ms var(--motion-ease-out);
	}
	.late {
		animation-delay: 300ms;
	}
	@keyframes ripple {
		from {
			opacity: 0.7;
		}
		to {
			opacity: 0;
			transform: scale(16);
		}
	}
	.title {
		--title: #fff;
		--title-size: clamp(58px, 19vw, 88px);
		position: relative;
		padding: calc(30px + env(safe-area-inset-top)) var(--gutter) 0;
		animation: rise var(--motion-slow) 200ms var(--motion-ease-out) backwards;
	}
	nav {
		position: relative;
		margin-top: auto;
		padding-bottom: 26px;
	}
	a {
		display: grid;
		gap: 5px;
		padding: 18px var(--gutter);
		border-top: 1px solid rgb(255 255 255 / 0.34);
		transition: padding-left var(--motion-base) var(--motion-ease-out);
		animation: rise var(--motion-slow) calc(260ms + var(--at) * 90ms) var(--motion-ease-out) backwards;
	}
	a:active {
		padding-left: 38px;
	}
	strong {
		font: 400 31px/1.02 var(--font-display);
		letter-spacing: -0.03em;
	}
	.primary {
		padding-block: 24px;
	}
	.primary strong {
		font-size: clamp(50px, 15.500vw, 70px);
		letter-spacing: -0.05em;
	}
	a span {
		font: italic 400 18px/1.2 var(--font-accent);
	}
	:focus-visible {
		outline-color: #fff;
		outline-offset: -6px;
	}
	/* Le « + » tourne sur place et devient la fermeture. */
	button {
		position: relative;
		flex: none;
		align-self: center;
		display: grid;
		place-items: center;
		width: 66px;
		height: 66px;
		margin-bottom: calc(var(--tab-bar-height) - 63px);
		border-radius: 50%;
		background: #fff;
		color: var(--color-wine);
		rotate: 135deg;
		animation: turn var(--motion-slow) var(--motion-spring);
	}
	@keyframes turn {
		from {
			rotate: 0deg;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(46px);
		}
	}
</style>
