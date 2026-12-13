Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 5, branche `fix/risk-profile-key` (4784e98, 681b2da, ee56952 (hashes d'avant réécriture d'un message de commit)), diff `main...fix/risk-profile-key`, checklists générale et web3.

## Findings

1. **Bloquant : régression du transport hors Sepolia.** `RainbowKitAndWagmiProvider.tsx` passe `transports: { [sepolia.id]: … }`. Dès que `transports` est fourni, RainbowKit 2.2.8 n'appelle plus `createDefaultTransports(chains)` (`transports || createDefaultTransports(chains)` dans `dist/index.js`), et wagmi appelle `rest.transports[chainId](…)` sans repli. Reproduit avec les bibliothèques du dépôt : pour la chaîne 31337 (`NEXT_PUBLIC_CHAIN_ENV=localhost`) ou 1 (`Mainnet`), `config.getClient()` lève `TypeError: rest.transports[chainId] is not a function`, alors que la configuration de main crée le client. Le déploiement local est documenté (README, « Déploiement complet » avec `--network localhost`, qui régénère `constants/index.ts`), le sélecteur `localhost` existe dans le code, et ce diff l'annonce dans `.env.example`. La production (sepolia) n'est pas touchée, et tsc ne voit rien : le générique de `getDefaultConfig` n'est contraint qu'à `Record<number, Transport>`. Correctif attendu : ajouter `[hardhat.id]: http()` et `[mainnet.id]: http()` à côté de l'entrée Sepolia (vérifié : client créé pour 1, 31337 et 11155111).
2. **À corriger dans le même tour : README E2E incomplet.** Le nœud de fork tourne par `npx hardhat` dans `../backend` (`playwright.config.ts`), mais la section « Lancer » ne demande `npm ci` que dans `frontend/`. Or hardhat et ses plugins ne sont que des devDependencies de `backend` : sans `npm ci` dans `backend`, le nœud de fork ne démarre pas. Ajouter `cd backend && npm ci`.
3. **Correctif de la clé : conforme.** AuthGuard, Header et StrategySelector lisent `kinoshi-risk-profile-${address.toLowerCase()}`, avec le même préfixe et la même casse que RiskProfileForm, `app/page.tsx` et `app/profil/page.tsx`. `git grep` : plus aucune lecture de la clé nue dans le code (seule mention : `docs/aidd/PLAN-RETENU.md`, qui décrit le bug). Sans adresse, `!!address` donne false ou null, et AuthGuard affiche de toute façon « Connecte ton wallet ». Changement de compte : AuthGuard et Header recalculent à chaque rendu déclenché par `useAccount`, et l'effet de StrategySelector dépend de `[address]`. Limite préexistante, non bloquante : le `hasProfile` du Header ne réagit pas à l'écriture dans localStorage (il se met à jour à la navigation suivante).
4. **Harnais : fidèle au plan.** Playwright est dans `frontend/e2e/`. Le nœud Hardhat est relancé à chaque exécution (`reuseExistingServer: false`) et forke le dernier bloc (pas de `blockNumber`) avec le chainId 11155111. Le wallet EIP-1193, annoncé en EIP-6963, relaie vers `127.0.0.1:8545` et utilise `eth_accounts[0]` du nœud, sans aucune clé. Le front tourne avec `NEXT_PUBLIC_RPC_URL_SEPOLIA=http://127.0.0.1:8545`. Il y a un seul scénario, les captures sont ignorées par git, et rien ne tourne en CI (`frontend-ci.yml` : ci, prettier, build). Repli vérifié avec viem : variable absente ou vide → `https://sepolia.drpc.org`, comme sur main. Sûreté : dans la trace Playwright du sommet, la page ne contacte que `127.0.0.1:3100` et `127.0.0.1:8545`. Le journal du nœud est ignoré hors `E2E_DEBUG`, et mes trois journaux d'exécution ne contiennent aucune clé (0 chaîne hexadécimale de 64 caractères, 0 « Private Key »).
5. **Écarts justifiés et documentés.**
   - (a) Tenderly au lieu de publicnode. Ma sonde `eth_getBalance`, en lecture seule, obtient de publicnode `pruned history unavailable` au bloc 0x100000 et `Archive requests require a personal token` à 130 blocs du sommet. Tenderly sert tous les blocs testés. Le message cité, `historical state <racine> is not available`, figure dans deux journaux de l'exécutant ; je l'ai compté, pas reproduit. L'écart est documenté dans la config, le README E2E et le commit.
   - (b) Retrait de 60 au lieu de Max. `handleMaxWithdraw` fait `toFixed(2)`, qui arrondit au plus proche, puis `isDisabled` exige `parseFloat(amount) > maxWithdrawableAmount` faux : la formulation « peut dépasser le maximum réel » du README est exacte.
   - (c) Chrome du système (158). Le cache contient chromium-1208 et 1255, alors que Playwright 1.66 attend la révision 1259. Le repli `E2E_BROWSER_CHANNEL=chromium` est documenté.
6. **Mineurs, non bloquants.**
   - Le sélecteur structurel `h3 + div button` `.nth(1)` est fragile.
   - Le retrait vérifie seulement une hausse des USDC, pas environ 60 nets de frais.
   - La capture `06-retrait` est prise avant le rafraîchissement de l'interface (solde 900, historique sans le retrait). Elle est à reprendre avant de servir au lot 10.
   - `FORK_RPC_URL` désigne le RPC amont côté backend, mais le nœud local dans `wallet.ts`.
   - Lockfile : seuls `@playwright/test`, `playwright` et `playwright-core` 1.66.0 sont ajoutés. Les 12 lignes retirées sont les champs `libc` des quatre `@next/swc-linux-*` (dérive locale de npm 11), sans effet sur les versions.

## Test evidence

- Avant (4784e98, worktree, `FORK_RPC_URL=https://sepolia.gateway.tenderly.co npm run test:e2e`) : 1 failed en 41 s, sur `getByRole('heading', { name: 'Investir' })` (ligne 61), après un `toHaveURL(/portefeuille/)` passé. `error-context.md` : « alert: Accès refusé Complète ton profil de risque pour accéder à cette page. » 2 captures. Entre 681b2da et ee56952, le diff du spec ne touche pas les étapes 1 à 3 : l'écart à l'étape 3 isole le correctif.
- Après (ee56952, `npm run test:e2e`) : 1 passed (41,9 s) au premier essai, 6 captures. Relancé avec `--trace on` : 1 passed (33,4 s). `git status --porcelain` est vide dans les deux worktrees. Après chaque exécution, les ports 8545 et 3100 sont libres et aucun processus ne reste.
- Front (sommet, Node 24.13.1, écart consigné) : `npm ci` 0, `prettier --check .` OK, lint « No ESLint warnings or errors », `npm run build` OK, `npx tsc --noEmit` 0.
- Back : `npm ci` 0, `npx hardhat test` 92 passing, `prettier --check .` OK. `npx tsc --noEmit` donne 0 après compilation ; sur un checkout neuf sans `typechain-types`, il sort 163 erreurs TS2339, ce qui est préexistant (la CI compile avant tsc).
- Gate de secrets sur `fix/risk-profile-key` : 0 fichier.
- Transport (node, `@wagmi/core` du worktree) : sur la branche, 31337 et 1 lèvent une TypeError ; sur main, le client se crée. Avec le correctif proposé, il se crée pour 1, 31337 et 11155111.

## Verdict

**Verdict**: CHANGES_REQUESTED

Corriger les points 1 et 2 (deux lignes de code et une ligne de README). Le reste peut fusionner en l'état. Critères de relance, et seuls motifs de blocage avec une régression introduite par la correction : client créé pour 1, 31337 et 11155111, `npx tsc --noEmit` et build du front verts, E2E du sommet vert.
