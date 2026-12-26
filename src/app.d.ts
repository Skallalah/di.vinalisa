// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			saveOutcome?: import('#lib/storage/notebook-storage.ts').SaveOutcome;
		}
		// interface Platform {}
	}
}

export {};
