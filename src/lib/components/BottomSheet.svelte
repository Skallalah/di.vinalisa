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
		background: rgb(0 0 0 / 0.66);
	}
	dialog[open] {
		animation: rise 460ms var(--motion-ease-out);
	}
	dialog[open]::backdrop {
		animation: fade var(--motion-base);
	}
	/* Une page qu'on tire du bas, coupée en biais comme la manchette. */
	.panel {
		display: flex;
		flex-direction: column;
		max-height: 88dvh;
		background: var(--color-paper);
		padding-bottom: env(safe-area-inset-bottom);
		clip-path: polygon(0 18px, 100% 0, 100% 100%, 0 100%);
		transition: translate var(--motion-base) var(--motion-ease-out);
	}
	.held {
		transition: none;
	}
	.grip {
		position: relative;
		padding: 40px var(--gutter) 14px;
		touch-action: none;
		cursor: grab;
	}
	.grip::before {
		content: '';
		position: absolute;
		top: 20px;
		left: 50%;
		width: 48px;
		height: 5px;
		margin-left: -24px;
		background: var(--grey-3);
		transform: skewX(-24deg);
	}
	h2 {
		font: italic 800 clamp(27px, 8vw, 36px) / 1 var(--font-ui);
		letter-spacing: -0.03em;
		text-transform: uppercase;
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
