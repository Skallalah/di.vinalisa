import { resolve } from '$app/paths';

/** Le dossier où le site est servi : `/di.vinalisa` sur GitHub Pages, rien sur un poste de travail. */
const base = resolve('/').replace(/\/$/, '');

/** L'adresse réelle d'une page ou d'une image de l'app. Une photo prise au téléphone (`data:`) passe telle quelle. */
export const link = (path: string) => (path.startsWith('/') ? base + path : path);

/** Le chemin d'une page dans l'app, quel que soit le dossier où elle est servie. */
export const pathIn = ({ pathname }: { readonly pathname: string }) => pathname.slice(base.length) || '/';
