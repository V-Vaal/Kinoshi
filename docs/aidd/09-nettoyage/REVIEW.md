Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 9, `refactor(front)` et `chore`. Branche `chore/nettoyage`, non poussée, deux commits au-dessus de main 0ed631b : 3755d22 (scripts) et 9c05e6c (front). Le brief citait b827c6f : d'après le reflog, 9c05e6c en est l'amend, avec le même arbre ; seul le message change (« 21 console.log » corrigé en « 16 »). Checklist générale appliquée. Node v24.13.1 (écart au Node 22 du plan ; la CI tourne en 22), npm 10.9.11 par npx.

## Findings
1. **Suppressions seules : conforme.** `grep -E '^\+[^+]'` donne 4 lignes.
   - L'import de `useUserPortfolio` est réécrit par prettier, sans `debugDecimalCalculation`.
   - Lockfile : deux `"peer": true` (valtio 2.1.7, proxy-compare 3.0.1) et une ligne `"license": "MIT",` réécrite pour la virgule. valtio reste installé comme peer de `derive-valtio` (tiré par `@reown/appkit*`), avec la même résolution que sur main ; seul `--omit=peer` le retirerait.
   - « Trois indicateurs peer » (PLAN.md et commit) est imprécis : deux indicateurs plus une virgule. Le compte de lignes est juste. Non bloquant.
2. **Fichiers supprimés : aucune référence cassée.** Les 26 fichiers sont exactement ceux annoncés : 11 morts, `ui/index.ts`, 6 modifiés, `package.json` et lockfile, 6 scripts.
   - `git grep` ne trouve aucun importeur (nom, chemin, alias `@/`, relatif, `import()`), ni rien dans les exports de `ui/index.ts`, les tsconfig, les `package.json` ou les workflows. `separator.tsx`, conservé, n'importe pas Radix.
   - Les 7 dépendances : aucun import ; aucune référence CSS (`globals.css` n'a que `@import 'tailwindcss'`, pas de `@plugin`) ; aucun paquet du lockfile ne les déclare en dépendance, peer ou optional.
   - react-tooltip est intact : `@floating-ui/dom` et `classnames` restent. Seul part `@floating-ui/react-dom`, tiré par le popper de Radix.
   - `lib/config.ts` et `.eslintrc.json` étaient déjà partis aux lots 2 et 6.
3. **Logs.** Le compte de 16 `console.log` est juste : 14 hors du bloc mort et 2 dedans, celui de `debugDecimalCalculation` partant avec la fonction.
   - Arguments tous purs : littéraux, `formatUnits`, `.length`, `!!`, `Number()`, `toString()`, et `getTokenSymbol`, qui est une table de correspondance.
   - Le `console.error` du catch du bloc mort part avec le bloc ; les autres catch gardent leur journal.
   - Restent 12 `console.*` dans l'application, tous dans des catch : 8 `console.log` « 🔍 … Error » (6 dans `useUserPortfolio`, 1 dans `SimpleDepositForm`, 1 dans `useOraclePriceEvents`), 3 `console.error`, 1 `console.warn`. S'y ajoute la sortie CLI de `scripts/copyabis.ts`. Plus de debug à retirer ; ces `console.log` d'erreur gagneraient à passer en `console.error`.
4. **Bloc de `SimpleDepositForm` (l.134 à 194 sur main) : sans effet, confirmé sur main.**
   - Il appelle `fetchOraclePrices` : imports dynamiques de modules déjà importés en statique (plus un JSON d'ABI), `readContract getPrice`, remplissage d'un `prices` jamais lu, puis un log. Ni setState, ni événement, ni écriture : seulement des `eth_call` et des logs.
   - `allocations` et `amount` ne sont plus lus dans l'effet mais restent dans ses dépendances : déclencheurs inchangés. Aucun import n'est devenu inutile.
   - Lint : 32 → 30 avertissements. Les deux disparus sont `vaultAssets` (fichier supprimé) et le `any` de `debugDecimalCalculation` ; le diff exact des deux listes ne montre aucun avertissement nouveau.
5. **Scripts : aucun appelant**, ni workflow ni `package.json`.
   - `addadmin.ts` est vide (0 octet). `deploymUSDC.ts` déployait et vérifiait un MockUSDC : doublon de `1-deploy.mocks.sepolia.ts`. `copyabis.sh` doublait `copyabis.ts`.
   - `setup-sepolia.sh` copiait le `.env` racine, clé privée comprise, vers `backend/.env` et `frontend/.env.local`, puis lançait copyabis et le build. Il est remplacé par les `.env.example` du lot 2 et `npm run copyabis`.
   - `update-addresses.sh` lisait `deployment-sepolia.json` (plus produit) et régénérait `constants/index.sepolia.ts` (supprimé au lot 2) : obsolète.
   - Le commit dit « remplacés par 2-deploy… ou sans usage ». C'est vrai grâce au « ou », mais le successeur de `deploymUSDC` est `1-deploy.mocks`. `README.sepolia.md` cite encore ces scripts : prévu au lot 10.
6. **`npm run copy-abis` du front échoue, sur main comme sur la branche.** Défaut préexistant, non bloquant, à reprendre au lot 10.
   - Cause : `path.join(__dirname, '../backend/…')` depuis `frontend/scripts` vise `frontend/backend`. `copyabis.ts` est identique sur main.
   - Le `.sh` supprimé, relatif au répertoire courant, était la seule variante côté front qui marchait depuis `frontend/`, et le README supprimé la documentait.
   - Alternative réelle : `cd backend && npm run copyabis`, qui copie 8 ABI sur 8 (Vault inchangé ; 2 lignes changées dans chacun des 7 autres fichiers, et sur MockUSDC il s'agit de bytecode et deployedBytecode). Le correctif (`../../backend`) ajoute des lignes : hors lot 9. Le README du lot 10 doit pointer vers le script du backend.
7. **Hors périmètre, signalé.**
   - `LangContext` et `lib/i18n` restent, avec une justification recevable dans PLAN.md. Restent aussi les 9 `any` de `useVaultUserEvents` et l'import inutilisé `isRealisticValue` (déjà sur main).
   - Restes cosmétiques de la règle des suppressions seules : `if` vides (`Historique` l.65, `useUserPortfolio` l.356), commentaires « Debug » orphelins (`Historique` l.64, `SimpleDepositForm` l.198, `useUserPortfolio` l.319 et 355), commentaire « snapshot » du `setTimeout` (`SimpleDepositForm` l.148).
8. **Secrets : aucun.** Aucun `.env` lu ; les worktrees n'en avaient pas.

## Test evidence
Avant : main 0ed631b. Après : 9c05e6c. Mesures dans des worktrees détachés, retirés depuis.
- **Installation** (`npx npm@10 ci`) : exit 0 avant et après, 855 puis 834 paquets ; les 21 en moins sont exactement les entrées retirées du lockfile. `npm ls --all` : exit 0 des deux côtés, mêmes anomalies (2 extraneous de sharp-wasm, 127 UNMET OPTIONAL), aucune dépendance manquante.
- **Front** : `prettier --check .` OK avant et après. Lint : 0 erreur, 32 → 30 avertissements. `tsc --noEmit` : 0 erreur avant et après. Build OK avant et après, avec les mêmes avertissements préexistants de @metamask/sdk ; first load de `/portefeuille` 406 → 401 kB.
- **E2E** (fork neuf, premier plan, ports libres) : 1 passed avant (1.1m) et après (1.6m), au premier essai chaque fois. Le scénario passe par `/profil`, donc par StrategySelector et react-tooltip. Aucun processus ni port restant ensuite.
- **Backend** (après) : `npm ci`, `hardhat compile` (34 fichiers) et `tsc --noEmit` sortent en 0.
  - `prettier --check scripts test contracts hardhat.config.ts` sort en 2, uniquement parce que `contracts/` ne contient que du `.sol` : aucun fichier n'y est pris en charge sans plugin Solidity.
  - Sans `contracts`, la même commande sort en 0, de même que la forme de la CI (`prettier --check .`).
- **copy-abis** : celui du front échoue (« Backend artifacts directory not found: …/frontend/backend/… », préexistant) ; celui du backend copie 8 ABI sur 8.
- **Diff** : 26 fichiers, 4 insertions, 1563 suppressions. Gate de secrets : 0 fichier, sur la branche et dans l'arbre de travail.

## Verdict
**Verdict**: APPROVE
Aucune régression de comportement (E2E, build, lint et tsc équivalents ou meilleurs), aucune référence cassée, aucun secret, et un diff fait de suppressions hors les 4 lignes justifiées. Les imprécisions de libellé et le défaut préexistant de `copy-abis` ne bloquent pas : à reprendre au lot 10.
