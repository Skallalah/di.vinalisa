<script lang="ts">
	import { computeRobeAppearance } from '#lib/domain/robe.ts';
	import type { TastingNoteDraft } from '#lib/domain/tasting-note.ts';

	let { draft }: { draft: TastingNoteDraft } = $props();
</script>

	<a href="/deguster/robe">
		<i style:background={computeRobeAppearance(draft.robe).colorHex}></i>
		<span>Reprendre ma fiche de vin {draft.color === 'red' ? 'rouge' : 'blanc'}</span>
	</a>

<style>
	a {
		position: fixed;
		inset: auto 0 calc(var(--tab-bar-height) + 34px);
		z-index: 9;
		width: fit-content;
		margin-inline: auto;
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 48px;
		padding: 8px 20px 8px 10px;
		border-radius: 999px;
		background: var(--color-ink);
		color: #fff;
		font-weight: 700;
		font-size: 15px;
		animation: arrive var(--motion-slow) var(--motion-ease-out);
	}
	i {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.35);
	}
	@keyframes arrive {
		from {
			transform: translateY(80px);
			opacity: 0;
		}
	}
</style>
