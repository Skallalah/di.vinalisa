<script lang="ts">
	/** Un viseur simulé : il « trouve » la soirée de démonstration sans allumer la caméra. */
	let { onfound }: { onfound: () => void } = $props();

	let dialog: HTMLDialogElement;
	let isOpen = $state(false);
	let isFound = $state(false);

	export function open() {
		isFound = false;
		isOpen = true;
		dialog.showModal();
	}
	$effect(() => {
		if (!isOpen) return;
		const finding = setTimeout(() => (isFound = true), 1900);
		const leaving = setTimeout(() => {
			dialog.close();
			onfound();
		}, 2500);
		return () => {
			clearTimeout(finding);
			clearTimeout(leaving);
		};
	});
</script>

<dialog bind:this={dialog} aria-label="Scanner le QR code" onclose={() => (isOpen = false)}>
	{#if isOpen}
		<div class={['finder', { found: isFound }]}>
			<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M4 26V12a8 8 0 0 1 8-8h14M74 4h14a8 8 0 0 1 8 8v14M96 74v14a8 8 0 0 1-8 8H74M26 96H12a8 8 0 0 1-8-8V74" /></svg>
			<i></i>
		</div>
		<p aria-live="polite">{isFound ? 'Soirée trouvée' : 'Vise le QR code de l’hôte'}</p>
		<small>Caméra simulée dans cette version</small>
		<button onclick={() => dialog.close()}>Annuler</button>
	{/if}
</dialog>

<style>
	dialog {
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		border: 0;
		color: #fff;
		background: radial-gradient(60% 40% at 50% 42%, #3b1613, #0b0302 75%);
	}
	dialog[open] {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 16px;
	}
	.finder {
		position: relative;
		width: min(70vw, 300px);
		aspect-ratio: 1;
		margin-bottom: 20px;
		overflow: hidden;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	svg {
		position: absolute;
		inset: 0;
		fill: none;
		stroke: #fff;
		stroke-width: 2.500;
		stroke-linecap: round;
	}
	i {
		position: absolute;
		inset: 0 6% auto;
		height: 34%;
		background: linear-gradient(transparent, rgb(182 106 99 / 0.75));
		border-bottom: 2px solid #ffd9bd;
		animation: sweep 1.500s ease-in-out infinite alternate;
	}
	.found {
		scale: 0.86;
	}
	.found svg {
		stroke: #f3cf85;
	}
	.found i {
		display: none;
	}
	p {
		font: 400 30px/1.1 var(--font-display);
	}
	button {
		min-height: 48px;
		margin-top: 20px;
		padding-inline: 26px;
		font-weight: 700;
	}
	@keyframes sweep {
		from {
			transform: translateY(-60%);
		}
		to {
			transform: translateY(190%);
		}
	}
</style>
