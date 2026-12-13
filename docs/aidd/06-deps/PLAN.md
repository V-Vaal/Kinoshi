# Plan lot 6 : chore(deps), correctifs de sécurité, lint, Dependabot

## Goal
Réduire les alertes de sécurité ouvertes par les mises à jour compatibles, passer le lint à `eslint .` et le mettre en CI, limiter Dependabot aux mises à jour de sécurité.

## Scope
- Front : `npm audit fix` (lockfile), `npm update tailwindcss @tailwindcss/postcss` (dans `^4`, retire `tar` : la PR #14 est ainsi remplacée), seconde passe d'`audit fix`, `eslint-config-next` en 15.5.29, script `lint` en `eslint .`, suppression de `.eslintrc.json` (la config plate `eslint.config.mjs` existait déjà), étape lint dans `frontend-ci.yml`.
- Back : `npm audit fix` (lockfile), `overrides` ciblé sur `ws` pour `ethers` et `@ethersproject/providers`.
- Conséquences directes de la mise à jour d'OpenZeppelin 5.3.0 vers 5.6.1 : `evmVersion: "cancun"` dans `hardhat.config.ts` (mcopy), type `mocha` ajouté à `tsconfig.json` du back.
- `.github/dependabot.yml` : npm pour `/frontend` et `/backend`, `open-pull-requests-limit: 0`, groupe `applies-to: security-updates`.
- Fermer les PR Dependabot #9, #10, #13 et #14, et seulement celles-là.

## Out-of-scope
- Mises à jour majeures (Next 16, hardhat-toolbox 7, hardhat-ignition 3, typechain 7), `npm audit fix --force`, alertes sans correctif compatible (WalletConnect, Reown, wagmi, viem, RainbowKit), les autres PR Dependabot (#15 à #31).
- Correction du code signalé par le lint : les règles `no-explicit-any` et `prefer-const` sont en avertissement.

## Files to touch
`frontend/package.json`, `frontend/package-lock.json`, `frontend/eslint.config.mjs`, `frontend/.eslintrc.json` (suppression), `.github/workflows/frontend-ci.yml`, `.github/dependabot.yml`, `backend/package.json`, `backend/package-lock.json`, `backend/hardhat.config.ts`, `backend/tsconfig.json`.

## Steps
1. Relever les alertes ouvertes et les versions directes avant.
2. `npm audit fix` dans les deux dossiers, `overrides` sur `ws`, config ESLint, Dependabot, CI.
3. Corriger la compilation (Cancun) et les types (mocha).
4. Vérifier, revue indépendante, PR, CI, preview, fermeture des quatre PR de bot, fusion, contrôle de la production.

## Tests / Checks
- Front : `npm ci`, prettier, `npm run lint` (0 erreur), `tsc`, build. Back : compile, `tsc`, 92 tests, couverture inchangée (100 % des lignes, 80,33 % des branches).
- E2E du lot 5 vert (gate de ce lot). CI `backend` et `frontend` verts, previews Vercel, contrôle Chrome.
- Alertes recomptées avant et après (Dependabot après fusion, `npm audit` en local).

## Rollback
`git revert` du squash : lockfiles et configs reviennent à l'état de main.
