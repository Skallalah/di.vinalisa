# Étape 1 : socle et moment de vérité. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une app mobile navigable où la fiche bouteille et l'étape Robe atteignent le niveau de finition visé, pour que Lenny valide la direction sur son téléphone.

**Architecture:** Application SvelteKit entièrement côté client, une route par écran. Les règles, données et valeurs de style vivent dans du TypeScript sans dépendance à Svelte ; les composants ne font qu'afficher. Le verre est une scène Three.js pilotée par une fonction pure qui traduit la saisie en apparence.

**Tech Stack:** Svelte 5.63, SvelteKit 3.7, adapter-static 4, Vite 8.4, TypeScript 7.1, Three.js 0.188, Vitest 5.1, Playwright 1.66 ; polices `@fontsource-variable/newsreader`, `@fontsource/radley`, `@fontsource-variable/urbanist` (toutes OFL).

**Spec:** `docs/superpowers/specs/2026-12-26-prototype-divinalisa-design.md`

**Périmètre :** l'étape 1 du design seulement. Les étapes 2 à 4 (solo complet, soirée, ressources) auront chacune leur plan, écrit après la validation de Lenny, car son retour peut changer la direction.

## Global Constraints

- Interface en français, tutoiement. Code, fichiers et identifiants en anglais, sauf les mots du métier `robe` et `soiree`. Une fiche se nomme `TastingNote` partout, jamais `tasting` seul.
- Couleurs : bordeaux `#651B1B`, terre cuite `#B66A63`, brun `#8B6858`, beige `#EDE7E0`, blanc cassé `#F8F7F5`, gris `#A6A6A6`. Le gris n'est pas utilisé pour du petit texte sur fond clair.
- `src/lib/domain/**` et `src/lib/design/**` n'importent ni `svelte`, ni `$app`, ni `three`.
- Aucun dessin ni SVG de bouteille. Les photos du V17 sont des doublures.
- `people.webp` et les noms de participants du V17 n'entrent jamais dans le dépôt.
- Aucun chiffre ni fait sur le vin inventé. Un contenu absent est masqué ou marqué « à venir ».
- Une animation n'empêche jamais de continuer ; `prefers-reduced-motion` est respecté ; cible 60 images/s sur iPhone récent ; version statique correcte sans animations au scroll natives.
- Tout réglage fonctionne au toucher simple et au clavier. Zones tactiles d'au moins 44 px.
- Rien n'est mis en ligne. Test sur téléphone via `npm run dev:phone` (réseau local, donc HTTP).

## Review Focus

1. **HTTP sur le réseau local** : `crypto.randomUUID` et les capteurs y sont indisponibles sur iPhone. L'app fonctionne quand même (test en tâche 3).
2. **WebGL absent ou contexte perdu au retour d'arrière-plan** : une image du verre s'affiche et la saisie continue (test en tâche 5).
3. **Stockage bloqué ou contenu illisible** (navigation privée, ancienne version) : l'app démarre avec un brouillon vide (test en tâche 3).
4. **Rechargement ou lien direct sur un écran profond, vin inconnu** : l'écran se rouvre ; un identifiant inconnu mène à un message avec retour à la collection (test en tâche 4).
5. **Changement rouge ↔ blanc après avoir choisi une teinte** : la teinte repasse sur une valeur valable pour la nouvelle couleur (test en tâche 2).

## File Structure

```
scripts/extract-v17-images.mjs          extrait les images utiles du V17
static/bottles/  static/robes/          doublures extraites
src/app.css                             reset + polices + variables CSS
src/lib/design/tokens.ts                couleurs, durées, courbes
src/lib/domain/wine.ts                  types Wine, Grape
src/lib/domain/demo-wines.ts            4 vins du V17
src/lib/domain/robe.ts                  teintes et apparence du vin
src/lib/domain/tasting-note.ts          brouillon et ses transitions
src/lib/storage/draft-storage.ts        lecture/écriture du brouillon
src/lib/state/draft.svelte.ts           brouillon réactif partagé
src/lib/glass/glass-scene.ts            scène Three.js, sans Svelte
src/lib/components/                     TabBar, AddSheet, ResumeBanner, LivingGradient,
                                        BottleStage, WineGlass, ScaleSlider, HuePicker
src/routes/                             +layout, profil, ressources, regions, collection,
                                        collection/[wineId], deguster, deguster/robe
tests/e2e/                              parcours Playwright
```

---

### Task 1: Socle, style et navigation

**Files:**
- Create: configuration du projet (`package.json`, `vite.config.ts`, `tsconfig.json`, `playwright.config.ts`, `src/app.html`), `src/app.css`, `src/lib/design/tokens.ts`, `src/routes/+layout.ts`, `src/routes/+layout.svelte`, `src/routes/+page.ts`, les quatre pages d'onglet, `src/lib/components/TabBar.svelte`, `src/lib/components/AddSheet.svelte`
- Test: `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Produces: `tokens.ts` exporte `colors: Record<'wine'|'terracotta'|'brown'|'linen'|'paper'|'grey'|'ink', string>` et `motion: { fast: 160; base: 320; slow: 720; reveal: 1400; easeOut: string; spring: string }` (ms). Les mêmes valeurs sont exposées en variables CSS `--color-*`, `--motion-*`, plus `--font-display`, `--font-accent`, `--font-ui`.
- Produces: routes `/profil`, `/ressources`, `/regions`, `/collection`, `/deguster`.

- [ ] **Step 1: Initialiser** avec `npx sv create` (modèle minimal, TypeScript) sans écraser `docs/` ni `.gitignore`, puis installer les dépendances du header. Scripts : `dev`, `dev:phone` (`vite dev --host`), `build`, `check` (`svelte-check`), `test` (`vitest run`), `test:e2e` (`playwright test`). `ssr = false` et `prerender = false` dans `+layout.ts`, `adapter-static` avec page de repli.
- [ ] **Step 2: Configurer Playwright** avec deux projets, `iPhone 15` (WebKit) et `Pixel 7` (Chromium), en parallèle, `webServer` sur la version construite. Lancer `npx playwright install webkit chromium`.
- [ ] **Step 3: Écrire le test**

```ts
test('les cinq entrées sont toujours accessibles', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/profil$/);
  const nav = page.getByRole('navigation', { name: 'Navigation principale' });
  for (const [label, path] of [['Ressources','/ressources'],['Régions','/regions'],['Collection','/collection'],['Profil','/profil']]) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  }
});
test('le bouton + propose trois choix et se ferme avec Échap', async ({ page }) => {
  await page.goto('/profil');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('link', { name: 'Noter un vin' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: /Rejoindre une soirée/ })).toBeDisabled();
  await expect(sheet.getByRole('button', { name: /Organiser une soirée/ })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
});
```

- [ ] **Step 4: Lancer** `npm run test:e2e`. Attendu : échec, routes et navigation absentes.
- [ ] **Step 5: Implémenter.** Ordre : Profil · Ressources · + · Régions · Collection. `AddSheet` utilise `<dialog>` natif, « Noter un vin » mène à `/deguster`, les deux choix de soirée portent « à venir ». Polices : Newsreader pour les titres, Radley italique pour l'accent, Urbanist (gras et italique) pour l'interface, déclarées une seule fois dans `app.css`. Sur ordinateur, l'app est centrée avec une largeur maximale de 480 px. Zones sûres de l'iPhone respectées en haut et en bas. Les quatre pages d'onglet ont leur titre dans le style de la charte et un état « à venir », sauf Collection (tâche 4).
- [ ] **Step 6: Vérifier** en parallèle `npm run check` et `npm run test:e2e`. Attendu : aucune erreur, tests verts.
- [ ] **Step 7: Commit** `feat: pose le socle, le style et la navigation`

### Task 2: Vins, robe et brouillon de fiche

**Files:**
- Create: `src/lib/domain/wine.ts`, `demo-wines.ts`, `robe.ts`, `tasting-note.ts`
- Test: `src/lib/domain/robe.test.ts`, `tasting-note.test.ts`, `demo-wines.test.ts`

**Interfaces:**
- Produces:

```ts
// wine.ts
export type WineColor = 'red' | 'white';
export interface Grape { name: string; percentage?: number; isDominant: boolean }
export interface Wine { id: string; title: string; color: WineColor; region: string; appellation: string;
  estate: string; winemaker?: string; vintage: number; grapes: Grape[]; priceEuros?: number;
  imagePath: string; isDemo: boolean }
// demo-wines.ts
export const demoWines: readonly Wine[];
export function findWine(id: string): Wine | undefined;
// robe.ts
export type Scale = 1 | 2 | 3 | 4 | 5;
export type RobeHue = 'pourpre'|'grenat'|'rubis'|'tuile'|'argente'|'jaune-pale'|'jaune-or'|'ambre';
export interface Robe { hue: RobeHue; intensity: Scale; clarity: Scale; viscosity: Scale }
export interface RobeAppearance { colorHex: string; opacity: number; haze: number; legs: number } // 0..1
export const robeHues: Record<WineColor, readonly { id: RobeHue; label: string; colorHex: string }[]>;
export function computeRobeAppearance(robe: Robe): RobeAppearance;
// tasting-note.ts
export interface TastingNoteDraft { id: string; color: WineColor; robe: Robe; startedAt: string }
export function createDraft(color: WineColor, id: string, startedAt: string): TastingNoteDraft;
export function changeColor(draft: TastingNoteDraft, color: WineColor): TastingNoteDraft;
export function updateRobe(draft: TastingNoteDraft, patch: Partial<Robe>): TastingNoteDraft;
```

- [ ] **Step 1: Écrire les tests**

```ts
// robe.test.ts
expect(robeHues.red.map(h => [h.label, h.colorHex])).toEqual([['Pourpre','#5c1130'],['Grenat','#913438'],['Rubis','#b84949'],['Tuilé','#ad603d']]);
expect(robeHues.white.map(h => [h.label, h.colorHex])).toEqual([['Argenté','#f0edbb'],['Jaune pâle','#f6e8a5'],['Jaune or','#eabd3e'],['Ambré','#bf782e']]);
// pour chaque pas de 1 à 5 : opacity croît avec intensity, haze décroît avec clarity, legs croît avec viscosity
// clarity 5 → haze 0 ; toutes les valeurs restent dans [0, 1] pour les 8 teintes
// à intensité égale, opacity d'un blanc < opacity d'un rouge
// tasting-note.test.ts
expect(createDraft('red','n1',t).robe).toEqual({ hue:'grenat', intensity:3, clarity:4, viscosity:3 });
expect(createDraft('white','n1',t).robe.hue).toBe('jaune-pale');
expect(changeColor(updateRobe(createDraft('red','n1',t),{ hue:'tuile', intensity:5 }),'white').robe).toMatchObject({ hue:'jaune-pale', intensity:5 });
expect(changeColor(tuileDraft,'red').robe.hue).toBe('tuile');
// updateRobe et changeColor ne modifient pas leur argument
// demo-wines.test.ts
expect(demoWines.map(w => w.id)).toEqual(['arbois','cheverny','brunes','bandol']);
// chaque vin : isDemo true, exactement un cépage dominant
expect(findWine('cheverny')?.grapes).toEqual([{name:'Sauvignon',percentage:80,isDominant:true},{name:'Chardonnay',percentage:20,isDominant:false}]);
expect(findWine('inconnu')).toBeUndefined();
```

- [ ] **Step 2: Lancer** `npm test`. Attendu : échec, modules absents.
- [ ] **Step 3: Implémenter.** Données des vins recopiées de `initialWines` dans `app.js` du V17 ; dans un assemblage sans pourcentages, le premier cépage cité est le dominant. Images : `/bottles/<id>.webp`.
- [ ] **Step 4: Lancer** `npm test`. Attendu : vert.
- [ ] **Step 5: Commit** `feat: modélise les vins, la robe et le brouillon de fiche`

### Task 3: Brouillon conservé et reprise

**Files:**
- Create: `src/lib/storage/draft-storage.ts`, `src/lib/state/draft.svelte.ts`, `src/lib/components/ResumeBanner.svelte`, `src/routes/deguster/+page.svelte`, `src/routes/deguster/robe/+page.svelte` (structure et choix de teinte simple ; le rendu final vient en tâche 6)
- Modify: `src/routes/+layout.svelte`
- Test: `src/lib/storage/draft-storage.test.ts`, `tests/e2e/draft.spec.ts`

**Interfaces:**
- Consumes: `TastingNoteDraft`, `createDraft`, `changeColor`, `updateRobe`.
- Produces: `readDraft(storage: Pick<Storage,'getItem'>): TastingNoteDraft | null` ; `writeDraft(storage: Pick<Storage,'setItem'|'removeItem'>, draft: TastingNoteDraft | null): boolean` (faux si l'écriture échoue) ; clé `divinalisa.tasting-note-draft.v1`.
- Produces: `draftState` avec `current: TastingNoteDraft | null`, `start(color: WineColor): void`, `setRobe(patch: Partial<Robe>): void`, `discard(): void`.

- [ ] **Step 1: Écrire les tests unitaires** : aller-retour identique ; `readDraft` renvoie `null` pour une clé absente, `'{oops'`, `'{"id":1}'`, une teinte inconnue, une intensité de 9, une teinte de rouge sur un vin blanc, et si `getItem` lève une erreur ; `writeDraft` renvoie `false` si `setItem` lève ; `writeDraft(storage, null)` supprime la clé.
- [ ] **Step 2: Écrire le test de parcours**

```ts
test('on consulte une ressource puis on reprend au même endroit', async ({ page }) => {
  await page.goto('/deguster');
  await page.getByRole('button', { name: 'Vin rouge' }).click();
  await page.getByRole('radio', { name: 'Tuilé' }).check();
  await expect(page.getByRole('link', { name: /Reprendre/ })).toBeHidden();
  await page.getByRole('link', { name: 'Ressources' }).click();
  await page.reload();
  await page.getByRole('link', { name: /Reprendre/ }).click();
  await expect(page).toHaveURL(/\/deguster\/robe$/);
  await expect(page.getByRole('radio', { name: 'Tuilé' })).toBeChecked();
});
test('démarre sans crypto.randomUUID ni stockage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, 'randomUUID', { value: undefined });
    Storage.prototype.setItem = () => { throw new DOMException('bloqué'); };
    Storage.prototype.getItem = () => { throw new DOMException('bloqué'); };
  });
  await page.goto('/deguster');
  await page.getByRole('button', { name: 'Vin blanc' }).click();
  await expect(page.getByRole('radio', { name: 'Jaune pâle' })).toBeChecked();
});
```

- [ ] **Step 3: Lancer** les deux suites en parallèle. Attendu : échec.
- [ ] **Step 4: Implémenter.** Identifiant : horodatage + `crypto.getRandomValues`. Le bandeau apparaît au-dessus de la navigation dès qu'un brouillon existe et qu'on est hors de `/deguster/**`. `/deguster` propose rouge ou blanc et, si un brouillon existe, « Reprendre » ou « Recommencer ». Ouvrir `/deguster/robe` sans brouillon renvoie à `/deguster`.
- [ ] **Step 5: Lancer** `npm test`, `npm run check` et `npm run test:e2e` en parallèle. Attendu : vert.
- [ ] **Step 6: Commit** `feat: conserve le brouillon et permet de reprendre la dégustation`

### Task 4: Collection et fiche bouteille

**Files:**
- Create: `scripts/extract-v17-images.mjs`, `static/bottles/*.webp`, `static/robes/*.webp`, `src/lib/components/LivingGradient.svelte`, `src/lib/components/BottleStage.svelte`, `src/routes/collection/[wineId]/+page.svelte`
- Modify: `src/routes/collection/+page.svelte`, `src/routes/+layout.svelte`
- Test: `tests/e2e/bottle.spec.ts`

**Interfaces:**
- Consumes: `demoWines`, `findWine`, `tokens`.
- Produces: `LivingGradient` avec `palette: readonly string[]` et `intensity?: number` (0..1) ; `BottleStage` avec `wine: Wine`.

- [ ] **Step 1: Extraire les images.** `node scripts/extract-v17-images.mjs <chemin/app.js>` lit `embeddedAssets` sans exécuter le fichier et n'écrit que cette liste : `arbois`, `cheverny`, `brunes`, `bandol` vers `static/bottles/`, `robe-rouge-0..3` et `robe-blanc-0..3` vers `static/robes/`. Source : le ZIP V17 dans `~/Downloads`, extrait hors du dépôt. Vérifier : 12 fichiers, aucun `people.webp`.
- [ ] **Step 2: Écrire le test** : les 4 bouteilles sont des liens portant leur titre ; toucher « Arbois » ouvre `/collection/arbois` avec le titre et l'image visibles ; en défilant, Région « Jura », Cépage « Chardonnay », Millésime « 2024 », Domaine et prix « 19,20 € » sont visibles ; retour navigateur restaure la collection ; rechargement de `/collection/arbois` affiche la fiche ; `/collection/inconnu` affiche « Bouteille introuvable » et un lien vers la collection ; avec `reducedMotion: 'reduce'`, toutes les informations sont visibles et `document.getAnimations()` ne contient aucune animation en cours.
- [ ] **Step 3: Lancer** `npm run test:e2e -- bottle`. Attendu : échec.
- [ ] **Step 4: Implémenter la collection** : étagère horizontale à accroche, une grande bouteille au centre, voisines en retrait, fond `LivingGradient` teinté par le vin centré.
- [ ] **Step 5: Implémenter la fiche** : bouteille plein écran fixée pendant que le contenu défile. Trois temps liés au scroll : (1) bouteille seule, grand titre derrière elle ; (2) bouteille décalée et agrandie, reflet lumineux qui la traverse, informations révélées une à une ; (3) retour au calme sur « Mes dégustations de ce vin », marqué « à venir ». Le reflet est découpé par la transparence de la photo (`mask-image`), l'ombre posée au sol. Animations au scroll natives sous `@supports (animation-timeline: view())`, mise en page statique sinon.
- [ ] **Step 6: Relier les deux** par une View Transition (`onNavigate`) : la bouteille touchée devient celle de la fiche. Navigation directe si l'API manque ou si les animations sont réduites.
- [ ] **Step 7: Lancer** `npm run check` et `npm run test:e2e` en parallèle, puis regarder des captures iPhone aux trois temps du scroll et corriger tout défaut visible. Attendu : vert, aucun texte sur la bouteille illisible.
- [ ] **Step 8: Commit** `feat: met en scène la collection et la fiche bouteille`

### Task 5: Le verre

**Files:**
- Create: `src/lib/glass/glass-scene.ts`, `src/lib/components/WineGlass.svelte`, `src/routes/atelier/verre/+page.svelte` (banc d'essai, disponible en développement seulement)
- Test: `tests/e2e/glass.spec.ts`

**Interfaces:**
- Consumes: `RobeAppearance`, `computeRobeAppearance`, images `static/robes/`.
- Produces: `createGlassScene(canvas: HTMLCanvasElement, options: { reducedMotion: boolean }): GlassScene` avec `setAppearance(a: RobeAppearance): void`, `setTilt(radians: number): void` (borné à ±0,6), `pour(): void`, `resize(width: number, height: number): void`, `destroy(): void`. Lève une erreur si WebGL est indisponible.
- Produces: `WineGlass` avec `robe: Robe` ; expose `data-renderer="webgl" | "image"`.

- [ ] **Step 1: Écrire le test** : `data-renderer` vaut `webgl` par défaut ; si `HTMLCanvasElement.prototype.getContext` renvoie `null`, il vaut `image`, une image de la bonne robe est visible et aucune erreur n'est levée ; après `WEBGL_lose_context.loseContext()`, il passe à `image`, et changer de teinte change l'image.
- [ ] **Step 2: Lancer** `npm run test:e2e -- glass`. Attendu : échec.
- [ ] **Step 3: Implémenter la scène.** Verre à pied en révolution (`LatheGeometry`), matériau physique transparent, éclairage d'environnement doux généré par le code. Le vin est un volume séparé, coupé par un plan qui reste horizontal quand le verre s'incline, avec une oscillation amortie. `opacity` règle la profondeur de couleur, le bord du vin restant plus clair ; `haze` trouble le volume ; `legs` fait couler des larmes sur la paroi après une inclinaison. `pour()` remplit le verre en `motion.reveal`. Three.js est chargé seulement sur cet écran.
- [ ] **Step 4: Maîtriser le coût** : densité de pixels plafonnée à 2, rendu arrêté quand rien ne bouge ou que la page est masquée, ressources libérées dans `destroy()`.
- [ ] **Step 5: Implémenter `WineGlass`** : glisser horizontalement incline le verre, relâcher le redresse. Le composant est décoratif pour les lecteurs d'écran ; les valeurs sont annoncées par les réglages.
- [ ] **Step 6: Juger le rendu** au banc d'essai : captures des 8 teintes, puis intensité, limpidité et viscosité à 1 et 5. Critères : chaque teinte se reconnaît face aux images de la charte, le blanc reste lisible sur fond clair, chaque réglage produit une différence visible sans légende. Corriger jusqu'à ce que ce soit le cas.
- [ ] **Step 7: Lancer** `npm run check` et `npm run test:e2e -- glass`. Attendu : vert.
- [ ] **Step 8: Commit** `feat: rend le verre et le vin en temps réel`

### Task 6: L'étape Robe

**Files:**
- Create: `src/lib/components/HuePicker.svelte`, `src/lib/components/ScaleSlider.svelte`
- Modify: `src/routes/deguster/+page.svelte`, `src/routes/deguster/robe/+page.svelte`
- Test: `tests/e2e/robe.spec.ts`

**Interfaces:**
- Consumes: `draftState`, `WineGlass`, `robeHues`.
- Produces: `HuePicker` avec `color: WineColor`, `value: RobeHue`, `onchange: (hue: RobeHue) => void` ; `ScaleSlider` avec `label: string`, `lowLabel: string`, `highLabel: string`, `value: Scale`, `onchange: (value: Scale) => void`. `ScaleSlider` sera réutilisé à l'étape 2.

- [ ] **Step 1: Écrire le test** : choisir « Vin rouge » montre les 4 teintes rouges, « Grenat » cochée ; le curseur « Intensité » passe de 3 à 4 avec la flèche droite, à 5 en touchant l'extrémité, et reste à 5 avec une flèche de plus ; Limpidité et Viscosité sont présentes ; recharger conserve les valeurs ; toucher un réglage pendant le remplissage du verre est pris en compte tout de suite ; à 375 × 667, le verre, les teintes et le bouton de sortie sont visibles sans défiler ; « Terminer pour l'instant » ramène à la collection et le bandeau « Reprendre » est présent.
- [ ] **Step 2: Lancer** `npm run test:e2e -- robe`. Attendu : échec.
- [ ] **Step 3: Implémenter `ScaleSlider`** sur `<input type="range" min="1" max="5" step="1">` habillé, repères « Faible / Forte », « Trouble / Limpide », « Fluide / Grasse », avec `aria-valuetext` du type « 4 sur 5 ».
- [ ] **Step 4: Implémenter l'écran** : le verre occupe la moitié haute ; les teintes sont un groupe de boutons radio en pastilles de vin ; les trois réglages apparaissent un à la fois, choisis par un sélecteur, pour garder le verre visible. Le fond `LivingGradient` suit la teinte. Changer de teinte fond la couleur en `motion.slow`.
- [ ] **Step 5: Implémenter l'entrée** `/deguster` : deux verres côte à côte, rouge et blanc ; celui qu'on touche grandit jusqu'à l'étape Robe, puis se remplit.
- [ ] **Step 6: Lancer** `npm run check`, `npm test` et `npm run test:e2e` en parallèle. Attendu : vert.
- [ ] **Step 7: Commit** `feat: fait de la robe une étape à manipuler`

### Task 7: Finition et validation sur téléphone

**Files:**
- Create: `README.md` (lancer, tester sur téléphone, remplacer une photo de bouteille, structure)
- Modify: tout fichier de l'étape qui présente un défaut

- [ ] **Step 1: Mesurer la fluidité** en Chromium avec processeur ralenti 4× : enregistrer une trace pendant le scroll de la fiche et l'inclinaison du verre. Attendu : aucune tâche de plus de 50 ms pendant le mouvement. Sinon corriger et mesurer à nouveau. La mesure finale se fait sur le téléphone de Lenny.
- [ ] **Step 2: Contrôler la revue visuelle** à 375 × 667, 393 × 852 et sur ordinateur, animations normales et réduites : débordements, contrastes (4,5:1 pour le texte), zones tactiles, orthographe.
- [ ] **Step 3: Vérifier le tout** en parallèle : `npm run check`, `npm test`, `npm run test:e2e`, `npm run build`. Attendu : tout vert.
- [ ] **Step 4: Vérifier le dépôt** : `git ls-files | grep -iE 'people|pptx|zip'` ne renvoie rien.
- [ ] **Step 5: Commit et envoi** `docs: explique comment lancer et tester le prototype`
- [ ] **Step 6: Remettre à Lenny** l'adresse locale à ouvrir sur son téléphone et trois questions : la bouteille, le verre et l'ambiance sont-ils au niveau visé ? Ne pas commencer l'étape 2 avant sa réponse.
