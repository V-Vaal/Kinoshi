# Plan lot 5 : fix(front) et test(e2e), clé du profil de risque et test de bout en bout

## Goal
Rendre `/portefeuille` accessible à un nouveau visiteur (la clé du profil est lue sans l'adresse) et poser un test de bout en bout qui le démontre avant le correctif et le valide après.

## Scope
- Harnais : Playwright dans `frontend/e2e/`, nœud Hardhat qui forke Sepolia (`backend/hardhat.fork.config.ts`, chainId 11155111, dernier bloc, fork neuf à chaque exécution), wallet simulé EIP-1193/EIP-6963 injecté dans la page, front local relié au nœud par `NEXT_PUBLIC_RPC_URL_SEPOLIA`.
- Transport configurable dans `RainbowKitAndWagmiProvider.tsx` (retombe sur le RPC public sans la variable).
- Un seul scénario : connexion, profil de risque, `/portefeuille`, mint de mUSDC, dépôt, retrait, contrôle des soldes sur la chaîne, captures à chaque étape (hors git).
- Correctif : lire `kinoshi-risk-profile-<adresse en minuscules>` dans `AuthGuard`, `Header` et `StrategySelector`.
- Script `npm run test:e2e`, documenté dans `frontend/e2e/README.md`.

## Out-of-scope
- E2E en CI (fork par RPC public trop instable), correctifs de fiabilité des transactions (lot 8), bouton « Max » arrondi du retrait (signalé, non corrigé).

## Files to touch
- `frontend/playwright.config.ts`, `frontend/e2e/*`, `frontend/package.json` et lockfile (@playwright/test), `frontend/.gitignore`, `frontend/.env.example`, `backend/hardhat.fork.config.ts`, `frontend/components/{RainbowKitAndWagmiProvider,AuthGuard,StrategySelector}.tsx`, `frontend/components/shared/Header.tsx`.

## Steps
1. Harnais et transport, commit seul. Lancer le scénario : il échoue sur `/portefeuille` (preuve du bug).
2. Correctif de la clé, commit seul. Le scénario passe.
3. Stabiliser le harnais (RPC de fork qui sert l'état historique, attente de l'interface).
4. Revue indépendante, PR, CI et preview, contrôle Chrome.

## Tests / Checks
- Avant correctif : `npm run test:e2e` échoue sur le titre « Investir » de `/portefeuille`. Après : 1 test vert, 6 captures.
- Front : `npm ci`, prettier, lint, build, `tsc` verts. Back : `tsc`, 92 tests verts. Node 24 en local (écart consigné).
- CI `backend` et `frontend` verts, preview Vercel, contrôle Chrome.

## Rollback
`git revert` du squash. Le correctif de la clé et le harnais sont indépendants et peuvent être annulés séparément.
