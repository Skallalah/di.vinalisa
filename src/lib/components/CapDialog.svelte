<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	/** Un écran sombre, entièrement consacré à une récompense. Existe seulement quand il est ouvert. */
	let { label, onclose, children }: { label: string; onclose: () => void; children: Snippet<[() => void]> } = $props();

	let dialog: HTMLDialogElement;
	onMount(() => dialog.showModal());
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="black" bind:this={dialog} aria-label={label} {onclose} onclick={(event) => event.target === dialog && dialog.close()}>
	{@render children(() => dialog.close())}
</dialog>

<style>
	dialog {
		position: fixed;
		inset: 0;
		width: min(100%, var(--page-width));
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0 auto;
		border: 0;
		outline: 0;
		overflow: hidden auto;
		padding: calc(20px + env(safe-area-inset-top)) var(--gutter) calc(26px + env(safe-area-inset-bottom));
		text-align: center;
	}
	dialog[open] {
		display: flex;
		flex-direction: column;
		align-items: center;
		/* « safe » : sur un petit écran, le haut reste atteignable au défilement. */
		justify-content: safe center;
		animation: appear var(--motion-base) ease-out;
	}
	dialog::backdrop {
		background: #000;
	}
	@keyframes appear {
		from {
			opacity: 0;
		}
	}
</style>
