# Plan lot 10 : docs, README final et SECURITY.md

## Goal
Un README honnête d'environ 100 lignes en français, un SECURITY.md de cinq lignes, trois captures, et la fin des trois README.sepolia.md qui décrivaient des scripts inexistants.

## Scope
- `README.md` réécrit : pitch, démo, trois captures (`docs/images/`, prises par l'E2E), statut, architecture, contrats Sepolia, « Tester sur Sepolia », lancement local et E2E, tests et couverture, limites connues, historique de sécurité, maintenance AIDD-Flow, licence.
- `SECURITY.md` : projet de formation, signalement par le canal privé de GitHub.
- Suppression de `README.sepolia.md` (racine), `frontend/README.sepolia.md`, `backend/scripts/README.sepolia.md` ; ce qui reste exact (faucet, réseau) est repris dans le README.
- `backend/package.json` : `deploy:sepolia` pointe sur `scripts/2-deploy.vault.sepolia.ts` (l'ancien `deploy.sepolia.ts` n'existe pas).
- Corrections des affirmations relevées par les revues précédentes : Node 22 (et non 18+), couverture 105 tests, 100 % lignes et 82,26 % branches, plus de promesse de NatSpec complète, de versioning sémantique ni de tests de sécurité ; réentrancy décrite par ce que le code fait (`ReentrancyGuard`).

## Out-of-scope
Vérification des contrats de 2025 et réglages GitHub (lot 11, le README sera alors mis à jour avec les liens réellement vérifiés), bilan (lot 12), licence.

## Files to touch
`README.md`, `SECURITY.md`, `docs/images/{accueil,portefeuille,depot}.png`, `backend/package.json`, les trois `README.sepolia.md` (supprimés).

## Steps
1. Choisir les captures (la capture du retrait est exclue : prise avant rafraîchissement, elle affiche encore 100 USDC investis).
2. Écrire le README et SECURITY.md à partir de faits relus dans le code (adresses de `constants/index.ts`, scripts, rôles du Vault, workflows).
3. Supprimer les README.sepolia.md, corriger `deploy:sepolia`.

## Tests / Checks
- Chaque affirmation du README est vérifiable (adresses, chiffres, scripts, liens) ; le gate de secrets reste à 0 ; prettier front et backend ; aucun lien interne cassé.

## Rollback
`git revert` du squash.
