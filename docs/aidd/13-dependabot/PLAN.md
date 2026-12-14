# Plan lot 13 : suivi Dependabot (PR de bot, override lodash, plancher wagmi)

## Goal
Solder les 14 PR Dependabot encore ouvertes : appliquer un seul correctif, lodash du backend par override ; les autres alertes n'ont pas de correctif, ou exigent une version majeure ou un override que ce lot exclut.

## Scope
- Fermer avec un commentaire factuel d'une ligne : #15 à #18, #21, #22, #26 à #28 (versions déjà dans les lockfiles de main, revérifiées), #29 et #30 (wagmi 2.19.5 et @metamask/sdk 0.33.1 déjà dans le lockfile de main ; ils sont remplacés par le relèvement du plancher de wagmi dans cette PR), #31 (le dépôt reste en Next 15.x : choix de périmètre, dans ce périmètre, c'est la seule voie pour les alertes postcss), #33 (postcss épinglé par next 15.5.29 ; la PR passe aussi next en 16.5.1 et wagmi en ^3.7.12, ERESOLVE avec rainbowkit), #34 (lodash appliqué par override ; hardhat-ignition 3 exige Hardhat 3, ERESOLVE ; diff 5.2.0 vers 5.2.2 serait possible mais l'alerte #295 resterait ouverte, la copie 7.0.0 sous le mocha de hardhat n'étant corrigée qu'en 8.0.3).
- Front : relever le plancher déclaré de `wagmi` de `^2.15.6` à `^2.19.5` (version déjà résolue), lockfile régénéré sous npm 10 (`npx npm@10 install --package-lock-only`), `npm ci` sous npm 10.
- Back : un seul override, `lodash: ^4.18.1`, seulement si `npm ci`, `tsc`, les tests et la couverture restent verts.
- Relever les alertes restantes après fusion et justifier chaque famille ; mettre à jour la section du README si elle les mentionne.

## Out-of-scope
Next 16, tout override d'une dépendance interne de Next (postcss), hardhat-ignition 3 et autres versions majeures du backend, tout autre override, changement de code applicatif. La fermeture d'autres PR que celles listées.

## Files to touch
`frontend/package.json`, `frontend/package-lock.json`, `backend/package.json`, `backend/package-lock.json`, `docs/aidd/13-dependabot/` (archives), éventuellement `README.md`.

## Steps
1. Revérifier chaque version dans les lockfiles de main avant de fermer une PR.
2. Override lodash dans le back, relancer `npm install --package-lock-only` sous npm 10, vérifier `npm ci`, compile, `tsc`, 105 tests, couverture. Si un de ces contrôles casse, retirer l'override.
3. Front : plancher wagmi, lockfile sous npm 10, `npm ci`, prettier, lint, `tsc`, build, E2E (la connexion du wallet est en jeu). Deux tentatives au plus ; en cas d'échec, retirer cette partie.
4. Revue indépendante, PR, CI, preview, fermeture des 14 PR de bot, fusion, relevé des alertes, contrôle de la production.

## Tests / Checks
- Back : `npm ci` (npm 10), compile, `tsc`, tests (105), couverture inchangée (100 % des lignes, 82,26 % des branches).
- Front : `npm ci` (npm 10), prettier, `npm run lint`, `tsc`, build, E2E vert.
- CI `backend` et `frontend` verts, previews Vercel. Alertes recomptées avant et après.

## Rollback
`git revert` du squash : manifestes et lockfiles reviennent à l'état de main.
