<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import BrandTitle from '#lib/components/BrandTitle.svelte';
	import EveningFrame from '#lib/components/evening/EveningFrame.svelte';
	import QrScanner from '#lib/components/evening/QrScanner.svelte';
	import { demoCode, demoGuests, demoHost, demoName, demoWines } from '#lib/domain/demo-evening.ts';
	import { eveningState } from '#lib/state/evening.svelte.ts';

	const toCode = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

	let code = $state(toCode(page.url.searchParams.get('code') ?? ''));
	let isUnknown = $state(false);
	let isOpening = $state(false);
	let scanner = $state<QrScanner>();
	const cells = $derived(Array.from({ length: 5 }, (_, index) => code[index] ?? ''));

	function type(input: HTMLInputElement) {
		code = toCode(input.value);
		input.value = code;
		isUnknown = false;
		if (code.length === 5) tryCode();
	}
	async function tryCode() {
		if (isOpening) return;
		if (code !== demoCode) {
			isUnknown = true;
			return;
		}
		isOpening = true;
		// Le temps de voir les lettres s'allumer.
		await new Promise((done) => setTimeout(done, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750));
		eveningState.start({
			role: 'guest', name: demoName, code: demoCode, host: demoHost, wines: demoWines, expected: demoGuests, startedAt: new Date().toISOString()
		});
		await goto('/soiree', { replaceState: true });
	}
	function useDemo() {
		code = demoCode;
		isUnknown = false;
		tryCode();
	}
	$effect(() => {
		// Un code reçu par le lien du QR code s'essaie tout seul.
		if (page.url.searchParams.get('code') && code.length === 5) tryCode();
	});
</script>

<EveningFrame title="Rejoindre une soirée">
	<header><BrandTitle main="Rejoindre" sub="une soirée à l’aveugle" /></header>
	<form
		onsubmit={(event) => {
			event.preventDefault();
			tryCode();
		}}
	>
		<label class={['code', { wrong: isUnknown, open: isOpening }]}>
			<span class="visually-hidden">Code de la soirée</span>
			<input
				type="text"
				value={code}
				oninput={(event) => type(event.currentTarget)}
				autocomplete="off"
				autocapitalize="characters"
				spellcheck="false"
				enterkeyhint="go"
			/>
			<span class="cells" aria-hidden="true">
				{#each cells as letter, index (index)}
					<i class={{ next: index === code.length }} style:--order={index}>{#key letter}<b>{letter}</b>{/key}</i>
				{/each}
			</span>
		</label>
		{#if isUnknown}
			<p class="error" role="alert">Aucune soirée avec ce code. Vérifie-le auprès de l’hôte.</p>
		{:else}
			<p>Cinq lettres, à demander à la personne qui reçoit.</p>
		{/if}
	</form>
	<div class="other">
		<button class="button" onclick={() => scanner?.open()}>Scanner le QR code</button>
		<button class="button quiet" onclick={useDemo}>Essayer la soirée de démonstration</button>
	</div>
</EveningFrame>
<QrScanner bind:this={scanner} onfound={useDemo} />

<style>
	header {
		padding: calc(18px + env(safe-area-inset-top)) 66px 0 var(--gutter);
	}
	form {
		display: grid;
		gap: 22px;
		margin-block: auto;
		padding: 36px var(--gutter);
	}
	.code {
		position: relative;
		display: block;
	}
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		opacity: 0;
		font-size: 40px;
		cursor: pointer;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}
	/* Cinq grands parallélogrammes qui s'emboîtent. */
	i {
		position: relative;
		isolation: isolate;
		display: grid;
		place-items: center;
		aspect-ratio: 0.52;
		margin-inline: -5px;
		font-style: normal;
	}
	i::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--grey-2);
		/* Un filet repère les cases vides sur le noir. */
		box-shadow: inset 0 -3px 0 #77726e;
		clip-path: polygon(22px 0, 100% 0, calc(100% - 22px) 100%, 0 100%);
		transition: background-color var(--motion-base) calc(var(--order) * 70ms);
	}
	i:has(b:not(:empty))::before {
		background: #fff;
	}
	b {
		color: #000;
		font: 400 clamp(52px, 16vw, 76px)/1 var(--font-display);
		animation: drop 420ms var(--motion-spring);
	}
	/* La case à remplir porte un trait blanc : la place ne tient pas qu'à une nuance de gris. */
	input:focus + .cells .next::after {
		content: '';
		position: absolute;
		inset: auto 16px 10px 2px;
		height: 5px;
		background: #fff;
		transform: skewX(-24deg);
	}
	input:focus-visible + .cells {
		outline: 3px solid #fff;
		outline-offset: 10px;
	}
	.open i::before,
	.open i:has(b)::before {
		background: var(--color-wine);
	}
	.open b {
		color: #fff;
		transition: color var(--motion-base) calc(var(--order) * 70ms);
	}
	.wrong .cells {
		animation: refuse 420ms;
	}
	p {
		padding-top: 14px;
		border-top: 1px solid rgb(255 255 255 / 0.26);
		font: italic 400 21px/1.2 var(--font-accent);
	}
	.error {
		border-top: 3px solid #fff;
		font: 800 16px/1.35 var(--font-ui);
	}
	.other {
		display: grid;
		gap: 10px;
		padding: 0 var(--gutter) 36px;
	}
	.other button {
		width: 100%;
		min-height: 58px;
		font-size: 17px;
	}
	@keyframes drop {
		from {
			transform: translateY(-34px);
			opacity: 0;
		}
	}
	@keyframes refuse {
		20%,
		60% {
			transform: translateX(-10px);
		}
		40%,
		80% {
			transform: translateX(10px);
		}
	}
</style>
