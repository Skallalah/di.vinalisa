/**
 * Une rangée de ressorts un peu lâches, comme la surface d'un liquide.
 * `draw` reçoit les valeurs, l'agitation (0 au repos) et le temps, à chaque image.
 * Volontairement hors de la réactivité de Svelte ; s'arrête de calculer une fois au repos.
 */
export function createSprings(
	draw: (values: readonly number[], energy: number, time: number) => void,
	startValue: number
) {
	const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let values: number[] = [];
	let speeds: number[] = [];
	let targets: readonly number[] = [];
	let energy = 0;
	let time = 0;
	let previous = 0;
	let frame = 0;

	function tick(now: number) {
		frame = 0;
		const elapsed = Math.min(previous ? (now - previous) / 1000 : 1 / 60, 0.033);
		previous = now;
		time += elapsed;
		let agitation = 0;
		values = values.map((value, index) => {
			speeds[index] += ((targets[index] - value) * 210 - speeds[index] * 13) * elapsed;
			agitation += Math.abs(speeds[index]);
			return value + speeds[index] * elapsed;
		});
		energy += (Math.min(agitation * 0.012, 0.035) - energy) * Math.min(1, elapsed * 7);
		draw(values, energy, time);
		const isSettled = agitation < 0.004 && energy < 0.0006;
		if (isSettled) previous = 0;
		else frame = requestAnimationFrame(tick);
	}

	return {
		aim(next: readonly number[]) {
			targets = next;
			if (isStill || values.length !== next.length) {
				values = next.map((value) => (isStill ? value : startValue));
				speeds = next.map(() => 0);
				draw(values, 0, 0);
			}
			if (!isStill && !frame) frame = requestAnimationFrame(tick);
		},
		stop: () => cancelAnimationFrame(frame)
	};
}
