# Plan lot 3 : ci, workflows et vérification de types du backend

## Goal
Rendre la CI fiable : Node 22, droits minimaux, un seul déclenchement par PR, jobs nommés `backend` et `frontend` (noms des checks requis du lot 11), et un `tsc --noEmit` backend vert.

## Scope
- `.github/workflows/backend-ci.yml` et `frontend-ci.yml` : Node 22, `permissions: contents: read`, `push` sur main et `pull_request`, suppression des filtres `paths`, `concurrency`, `workflow_dispatch`, cache npm, jobs renommés.
- Backend : import cassé de `scripts/2-deploy.vault.sepolia.ts` corrigé, étape `npx tsc --noEmit` ajoutée après la compilation, script `lint` cassé retiré.

## Out-of-scope
- Lint du front en CI (lot 6), réécriture du script de déploiement (lot 7), script `deploy:sepolia` (lot 10).

## Files to touch
- `.github/workflows/backend-ci.yml`, `.github/workflows/frontend-ci.yml`, `backend/scripts/2-deploy.vault.sepolia.ts`, `backend/package.json`.

## Steps
1. Réécrire les deux workflows.
2. Pointer l'import du script vers `frontend/constants` (mêmes noms exportés), puis `tsc --noEmit` en local.
3. Retirer le script `lint` de `backend/package.json`.
4. Revue indépendante, PR, contrôle des checks `backend` et `frontend` sur la PR.

## Tests / Checks
- Local (Node 24) : `npx tsc --noEmit` rc 0, 92 tests verts, prettier vert sur les fichiers touchés et sur les workflows.
- Sur la PR : jobs `backend` et `frontend` verts, une seule exécution par job, Node 22 dans les journaux.

## Rollback
`git revert` du squash. Les anciens noms de jobs (`test`, `frontend-check`) ne sont pas requis avant le lot 11.
