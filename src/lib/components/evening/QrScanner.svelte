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

<dialog class="black" bind:this={dialog} aria-label="Scanner le QR code" onclose={() => (isOpen = false)}>
	{#if isOpen}
		<div class={['finder', { found: isFound }]}>
			<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M15 26L18 3H41M76 3H98L95 26M85 74L82 97H59M24 97H2L5 74" /></svg>
			<i></i>
		</div>
		<p aria-live="polite">{isFound ? 'Soirée trouvée' : 'Vise le QR code de l’hôte'}</p>
		<small>Caméra simulée dans cette version</small>
		<button class="button quiet" onclick={() => dialog.close()}>Annuler</button>
	{/if}
</dialog>

<style>
	dialog {
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		border: 0;
	}
	dialog[open] {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 16px;
	}
	/* Un viseur incliné, comme tout ce qui est découpé dans le carnet. */
	.finder {
		position: relative;
		width: min(76vw, 320px);
		aspect-ratio: 1;
		margin-bottom: 24px;
		transition: scale var(--motion-base) var(--motion-spring);
	}
	.finder::before {
		content: '';
		position: absolute;
		inset: 7%;
		background: var(--grey-1);
		clip-path: polygon(11% 0, 100% 0, 89% 100%, 0 100%);
		transition: background-color var(--motion-base);
	}
	svg {
		position: absolute;
		inset: 0;
		fill: none;
		stroke: #fff;
		stroke-width: 2;
		stroke-linecap: square;
	}
	i {
		position: absolute;
		inset: 8% 10% auto;
		height: 4px;
		background: #fff;
		transform: skewX(-28deg);
		animation: sweep 1.500s ease-in-out infinite alternate;
	}
	.found {
		scale: 0.9;
	}
	/* Trouvée : le bloc devient bordeaux et porte une coche. */
	.found::before {
		background: var(--color-wine);
	}
	.found::after {
		content: '';
		position: absolute;
		inset: 36% 33% auto;
		height: 18%;
		border: solid #fff;
		border-width: 0 0 8px 8px;
		rotate: -45deg;
	}
	.found i {
		display: none;
	}
	p {
		font: italic 800 26px/1.1 var(--font-ui);
		letter-spacing: -0.03em;
		text-align: center;
		text-transform: uppercase;
		padding-inline: var(--gutter);
	}
	small {
		font: italic 400 17px/1.2 var(--font-accent);
		color: var(--grey-text);
	}
	button {
		margin-top: 20px;
		min-width: 180px;
	}
	@keyframes sweep {
		to {
			top: 90%;
		}
	}
</style>
