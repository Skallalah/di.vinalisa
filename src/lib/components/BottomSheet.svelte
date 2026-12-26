<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Un panneau qui monte du bas de l'écran. Se ferme en touchant dehors, avec Échap ou en le tirant vers le bas. */
	let { title, children }: { title: string; children: Snippet<[() => void]> } = $props();

	let dialog: HTMLDialogElement;
	let isOpen = $state(false);
	let start = $state<number>();
	let pull = $state(0);

	export function open() {
		pull = 0;
		isOpen = true;
		dialog.showModal();
	}
	export function close() {
		dialog.close();
	}
	function release() {
		if (pull > 90) close();
		else pull = 0;
		start = undefined;
	}
</script>

<!-- Le contenu n'existe qu'ouvert : l'écran dessous reste léger. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	aria-label={title}
	onclose={() => (isOpen = false)}
	onclick={(event) => event.target === dialog && close()}
>
	{#if isOpen}
		<div class={["panel", { held: start !== undefined }]} style:translate="0 {pull}px">
			<div
				class="grip"
				role="presentation"
				onpointerdown={(event) => {
					start = event.clientY;
					event.currentTarget.setPointerCapture(event.pointerId);
				}}
				onpointermove={(event) => start !== undefined && (pull = Math.max(0, event.clientY - start))}
				onpointerup={release}
				onpointercancel={release}
			>
				<h2>{title}</h2>
			</div>
			{@render children(close)}
		</div>
	{/if}
</dialog>

<style>
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
	dialog {
		width: min(100%, var(--page-width));
		max-width: none;
		max-height: none;
		margin: auto auto 0;
		border: 0;
		outline: 0;
		background: none;
		color: var(--color-ink);
		overflow: clip;
	}
	dialog::backdrop {
		background: rgb(30 8 6 / 0.62);
	}
	dialog[open] {
		animation: rise 460ms var(--motion-ease-out);
	}
	dialog[open]::backdrop {
		animation: fade var(--motion-base);
	}
	.panel {
		display: flex;
		flex-direction: column;
		max-height: 88dvh;
		border-radius: 28px 28px 0 0;
		background: var(--color-paper);
		padding-bottom: env(safe-area-inset-bottom);
		transition: translate var(--motion-base) var(--motion-ease-out);
	}
	.held {
		transition: none;
	}
	.grip {
		position: relative;
		padding: 30px var(--gutter) 12px;
		touch-action: none;
		cursor: grab;
	}
	.grip::before {
		content: '';
		position: absolute;
		top: 11px;
		left: 50%;
		width: 44px;
		height: 5px;
		margin-left: -22px;
		border-radius: 3px;
		background: var(--color-grey);
	}
	h2 {
		font-size: 34px;
		letter-spacing: -0.025em;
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
</style>
