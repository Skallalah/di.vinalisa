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
		<a href="/deguster" class="choice primary">
			<strong>Noter un vin</strong>
			<span>Robe, bouche, arômes : ta fiche en quelques gestes.</span>
		</a>
		<button class="choice" disabled>
			<strong>Rejoindre une soirée</strong>
			<span>Déguster à l’aveugle avec un code. À venir.</span>
		</button>
		<button class="choice" disabled>
			<strong>Organiser une soirée</strong>
			<span>Choisir les vins et mener la dégustation. À venir.</span>
		</button>
	</div>
</dialog>

<style>
	dialog {
		width: min(100%, var(--page-width));
		max-width: none;
		margin: auto auto 0;
		border: 0;
		background: none;
		color: var(--color-paper);
		overflow: clip;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.55);
	}
	dialog[open] {
		animation: rise var(--motion-slow) var(--motion-ease-out);
	}
	dialog[open]::backdrop {
		animation: fade var(--motion-base);
	}
	@keyframes rise {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	.choices {
		display: grid;
		background: var(--color-ink);
		border-radius: 28px 28px 0 0;
		overflow: clip;
		padding-bottom: env(safe-area-inset-bottom);
	}
	.choice {
		display: grid;
		gap: 4px;
		padding: 24px var(--gutter);
		text-align: left;
	}
	.choice:focus-visible {
		outline-color: #fff;
		outline-offset: -8px;
		border-radius: 28px;
	}
	.choice strong {
		font: 400 30px/1.05 var(--font-display);
		letter-spacing: -0.02em;
	}
	.choice span {
		font-size: 15px;
		opacity: 0.85;
	}
	.choice:disabled {
		cursor: default;
		color: #b9b1ac;
	}
	.primary {
		padding-block: 34px 36px;
		background:
			radial-gradient(60% 90% at 88% 10%, var(--color-terracotta), transparent),
			radial-gradient(50% 80% at 55% 110%, var(--color-brown), transparent), var(--color-wine);
	}
	.primary strong {
		font-size: 42px;
	}
</style>
