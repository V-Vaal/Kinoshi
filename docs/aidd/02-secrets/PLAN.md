# Plan lot 2 : fix(security), secrets et fichiers indus

## Goal
Retirer du code les clés exposées (clé privée de test et clé d'API Alchemy) et les sorties de compilation commitées, documenter l'incident et poser le cadre de l'expérience dans docs/aidd/.

## Scope
- Suppression de backend/scripts/mintMUSDC.ts, frontend/utils/client.ts, frontend/lib/wagmi.sepolia.ts, frontend/constants/index.sepolia.ts, frontend/lib/config.ts.
- `git rm -r backend/bin` et `bin/` dans .gitignore.
- backend/.env.example et frontend/.env.example, exception `!.env.example` dans .gitignore.
- docs/aidd/README.md et docs/aidd/PLAN-RETENU.md (copie du plan avec masquages).

## Out-of-scope
- Réécriture de l'historique, suppression des scripts obsolètes (lot 9), correctifs CI et backend (lot 3).
- Révocation de la clé Alchemy (non réalisable par l'agent : l'app n'offre que rotation ou suppression complète).

## Files to touch
- Suppressions listées ci-dessus, `.gitignore`, `backend/.env.example`, `frontend/.env.example`, `docs/aidd/README.md`, `docs/aidd/PLAN-RETENU.md`.

## Steps
1. Gate de secrets avant : 4 fichiers (fait). `git grep` des importeurs : aucun import hors des fichiers supprimés eux-mêmes.
2. Suppressions, .gitignore, .env.example.
3. docs/aidd/README.md, puis PLAN-RETENU.md généré par sed depuis la copie figée du plan.
4. Vérifications locales, puis revue indépendante.

## Tests / Checks
- Gate de secrets après : 0 fichier. `diff` entre le plan original et PLAN-RETENU.md : uniquement les masquages.
- Front : `npm ci`, prettier, lint, build verts. Back : 92 tests verts, couverture 100 % lignes et 80,33 % branches, `tsc` avec l'erreur connue du lot 3.
- CI et preview Vercel, puis contrôle Chrome du preview et de la production.

## Rollback
`git revert` du squash. L'historique n'étant pas réécrit, la clé reste compromise quoi qu'il arrive.
