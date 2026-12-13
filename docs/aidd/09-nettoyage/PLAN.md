# Plan lot 9 : nettoyage mécanique (refactor(front) et chore)

## Goal
Retirer le code mort, les logs de debug, un bloc sans effet, des dépendances non importées et des scripts obsolètes, sans changer le comportement.

## Scope
- Fichiers jamais importés : `Dashboard`, `Alert`, `shared/Footer`, `shared/NotConnected`, `useUserInvestmentStats`, `useVaultAnomaly`, coquilles `ui/` (`dialog`, `select`, `slider`, `textarea`, `tooltip`) et leurs exports dans `ui/index.ts`.
- 16 `console.log` de debug (les journaux d'erreur des `catch` restent), `debugDecimalCalculation`, le bloc sans effet du dépôt (snapshot RWA qui lit l'oracle puis n'en fait rien), un commentaire de process.
- Dépendances non importées : `@radix-ui/react-dialog`, `-separator`, `-tooltip`, `-slider`, `valtio`, `dotenv`, `tw-animate-css` (npm 10).
- Scripts : `scripts/setup-sepolia.sh`, `scripts/update-addresses.sh`, `backend/scripts/addadmin.ts`, `backend/scripts/deploymUSDC.ts`, `frontend/scripts/copyabis.sh`, `frontend/scripts/README.md`.

## Out-of-scope
- `LangContext` et `lib/i18n` (le provider entoure l'arbre : le retirer ré-indenterait des lignes, donc le diff ne serait plus fait de suppressions), les 9 `any`, les imports inutilisés laissés par les suppressions, les références de `README.sepolia.md` aux scripts supprimés (lot 10).

## Files to touch
Les fichiers ci-dessus, plus `frontend/package.json`, `frontend/package-lock.json`, `frontend/components/{Historique,SimpleDepositForm,SimpleRedeemForm}.tsx`, `frontend/hooks/{useUserPortfolio,useVaultUserEvents}.ts`, `frontend/utils/decimalUtils.ts`.

## Steps
1. Vérifier par `git grep` que chaque fichier supprimé n'est importé nulle part.
2. Supprimer fichiers, exports, dépendances ; retirer les logs par analyse syntaxique (TypeScript), le bloc à la main.
3. Prettier, tsc, lint, build, E2E.

## Tests / Checks
- Le diff ne contient que des suppressions, à quatre lignes près : l'import réécrit par prettier et deux indicateurs `peer` et une virgule du lockfile, ajoutés par npm.
- Front : prettier, lint (0 erreur, 30 avertissements contre 32), `tsc`, build ; backend `tsc` et prettier. E2E vert.

## Rollback
`git revert` du squash.
