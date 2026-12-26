/** `crypto.randomUUID` n'existe pas en HTTP, donc pas sur un téléphone relié au réseau local. */
export function createId(): string {
	const random = crypto.getRandomValues(new Uint32Array(2));
	return `${Date.now().toString(36)}-${random[0].toString(36)}${random[1].toString(36)}`;
}
