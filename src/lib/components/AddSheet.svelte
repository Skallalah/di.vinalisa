<script lang="ts">
	import { onNavigate } from '$app/navigation';

	let dialog: HTMLDialogElement;

	export function open() {
		dialog.showModal();
	}

	onNavigate(() => dialog.close());

	function closeOnBackdrop(event: MouseEvent) {
		if (event.target === dialog) dialog.close();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dialog} aria-label="Ajouter" onclick={closeOnBackdrop}>
	<div class="choices">
		<a href="/deguster" class="choice primary" style:--order="0">
			<strong>Noter un vin</strong>
			<span>Robe, bouche, arômes : ta fiche en quelques gestes.</span>
		</a>
		<a href="/soiree/rejoindre" class="choice" style:--order="1">
			<strong>Rejoindre une soirée</strong>
			<span>Un code, des vins à l’aveugle, tes paris contre la table.</span>
		</a>
		<a href="/soiree/organiser" class="choice" style:--order="2">
			<strong>Organiser une soirée</strong>
			<span>Choisis les vins et mène la dégustation.</span>
		</a>
	</div>
</dialog>

<style>
	dialog {
		width: min(100%, var(--page-width));
		max-width: none;
		margin: auto auto 0;
		border: 0;
		background: none;
		color: #000;
		overflow: clip;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.66);
	}
	dialog[open] {
		animation: rise var(--motion-slow) var(--motion-ease-out);
	}
	dialog[open]::backdrop {
		animation: fade var(--motion-base);
	}
	/* Les rubriques des Ressources : des blocs inclinés, l'un sous l'autre. */
	.choices {
		display: grid;
		gap: 12px;
		padding: 46px var(--gutter) calc(30px + env(safe-area-inset-bottom));
		background: #fff;
		clip-path: polygon(0 20px, 100% 0, 100% 100%, 0 100%);
	}
	.choice {
		display: grid;
		justify-items: center;
		gap: 6px;
		padding: 20px 34px 21px;
		position: relative;
		isolation: isolate;
		text-align: center;
		animation: arrive var(--motion-slow) calc(90ms + var(--order) * 70ms) var(--motion-ease-out) backwards;
		transition: scale var(--motion-base) var(--motion-ease-out);
	}
	/* La forme vit derrière le texte : l'anneau de focus n'est pas rogné. */
	.choice::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: #e4e2df;
		clip-path: polygon(24px 0, 100% 0, calc(100% - 24px) 100%, 0 100%);
	}
	.choice:active {
		scale: 0.97;
	}
	.choice:focus-visible {
		outline: 3px solid #000;
		outline-offset: 2px;
	}
	.choice strong {
		font: italic 800 clamp(19px, 5.800vw, 26px) / 1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.choice span {
		max-width: 26ch;
		font: italic 400 16px/1.2 var(--font-accent);
		text-wrap: balance;
	}
	.primary {
		padding-block: 32px 34px;
		color: #fff;
	}
	.primary::before {
		background: #000;
		clip-path: none;
	}
	.primary:focus-visible {
		outline-color: #fff;
		outline-offset: -8px;
	}
	.primary strong {
		font-size: clamp(30px, 9.400vw, 42px);
	}
	@keyframes rise {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(-34px);
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
</style>
