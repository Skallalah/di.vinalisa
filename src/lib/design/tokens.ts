export const colors = {
	wine: '#651B1B',
	terracotta: '#B66A63',
	brown: '#8B6858',
	linen: '#EDE7E0',
	paper: '#F8F7F5',
	grey: '#A6A6A6',
	ink: '#000000'
} as const;

/** Durées en millisecondes. */
export const motion = {
	fast: 160,
	base: 320,
	slow: 720,
	reveal: 1400,
	easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
	spring:
		'linear(0, 0.36 9%, 0.81 20%, 1.04 30%, 1.09 38%, 1.05 50%, 1 64%, 0.99 78%, 1)'
} as const;

export function toCssVariables(): Record<string, string> {
	const variables: Record<string, string> = {};
	for (const [name, value] of Object.entries(colors)) variables[`--color-${name}`] = value;
	for (const [name, value] of Object.entries(motion)) {
		const cssName = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
		variables[`--motion-${cssName}`] = typeof value === 'number' ? `${value}ms` : value;
	}
	return variables;
}
