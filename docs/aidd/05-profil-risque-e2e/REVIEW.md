Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 5, second tour. Branche `fix/risk-profile-key` (4784e98, 681b2da, ee56952, 56e0144), diff `main...fix/risk-profile-key`. Le premier tour (CHANGES_REQUESTED) demandait deux corrections ; ce tour applique les critères de relance fixés alors.

## Findings

1. **Point 1 du premier tour, corrigé.** 56e0144 ajoute `[hardhat.id]: http()` et `[mainnet.id]: http()` à côté de l'entrée Sepolia dans `RainbowKitAndWagmiProvider.tsx`, avec un commentaire qui explique pourquoi. Avec l'objet `transports` du sommet, le client wagmi se crée pour les chaînes 1, 31337 et 11155111. L'entrée Sepolia est inchangée : sans la variable, le repli reste `https://sepolia.drpc.org`, comme sur main. La production n'est donc pas modifiée.
2. **Point 2 du premier tour, corrigé.** La section « Lancer » de `frontend/e2e/README.md` commence par `(cd backend && npm ci)`, depuis la racine, avant `cd frontend`.
3. **Aucune régression introduite par la correction.** 56e0144 ne touche que ces deux fichiers (5 lignes ajoutées, aucune retirée). Le reste du lot est inchangé depuis le premier tour.
4. **Acquis du premier tour, toujours valables.**
   - Le correctif de la clé `kinoshi-risk-profile-<adresse en minuscules>` est identique aux écritures, et le code ne lit plus nulle part la clé nue.
   - Le harnais est fidèle au plan, et le wallet simulé ne manipule aucune clé.
   - Les trois écarts sont justifiés et documentés : (a) Tenderly, parce que publicnode n'est pas un nœud d'archive ; (b) un retrait de 60 au lieu de « Max », à cause de `toFixed(2)` ; (c) Chrome du système, parce que le Chromium en cache (1208/1255) ne correspond pas à Playwright 1.66 (1259).
5. **Mineurs, toujours non bloquants.**
   - Le sélecteur `h3 + div button` `.nth(1)` est fragile, et le retrait ne vérifie qu'une hausse des USDC.
   - La capture `06-retrait` est prise avant le rafraîchissement de l'interface : à reprendre avant de servir au lot 10.
   - `FORK_RPC_URL` a deux sens différents, et le lockfile perd les champs `libc` des `@next/swc-linux-*` (dérive locale de npm 11).

## Test evidence

- **Avant** (premier tour, 4784e98, `FORK_RPC_URL=https://sepolia.gateway.tenderly.co npm run test:e2e`) : 1 failed, sur `getByRole('heading', { name: 'Investir' })` après un `toHaveURL(/portefeuille/)` passé. `error-context.md` affiche « Accès refusé Complète ton profil de risque pour accéder à cette page. »
- **Après** (sommet 56e0144, worktree neuf, `npm ci` dans le front et le back, `npm run test:e2e` au premier plan) : 1 passed (41,8 s), 6 captures, `git status --porcelain` vide.
  - Ports 8545 et 3100 libres avant et après, aucun processus restant.
  - Journal sans clé : 0 chaîne hexadécimale de 64 caractères, 0 « Private Key ».
- **Transport** (node, `@wagmi/core` du worktree, objet `transports` copié du sommet) : client OK pour 1 (`eth.merkle.io`), 31337 (`127.0.0.1:8545`) et 11155111 (`sepolia.drpc.org`). Au premier tour, sur ee56952, 1 et 31337 levaient `TypeError: rest.transports[chainId] is not a function`.
- **Front** (sommet, Node 24.13.1, écart consigné) : `npm ci` 0, `npx tsc --noEmit` 0, `npm run build` OK (« Compiled successfully »), `prettier --check .` OK, lint sans avertissement ni erreur.
- **Back** (premier tour, inchangé depuis) : `npx hardhat test` 92 passing, `npx tsc --noEmit` 0 après compilation, `prettier --check .` OK.
- **Gate de secrets** sur `fix/risk-profile-key` : 0 fichier.

## Verdict

**Verdict**: APPROVE

Les critères de relance sont remplis, et la correction n'introduit aucune régression. Les mineurs du point 5 peuvent être traités dans un lot ultérieur.
