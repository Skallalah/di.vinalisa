/** Le stockage du navigateur, ou un stockage muet s'il est interdit : la saisie continue en mémoire. */
export function browserStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
	try {
		return window.localStorage;
	} catch {
		return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
	}
}
