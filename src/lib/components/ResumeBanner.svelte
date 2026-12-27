<script lang="ts">
	import { link } from '#lib/paths.ts';
	/** Rappelle ce qui est en cours, pour y revenir d'un geste. */
	let { href, label, color }: { href: string; label: string; color: string } = $props();
</script>

<a href={link(href)}>
	<i style:background={color}></i>
	<span>{label}</span>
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
