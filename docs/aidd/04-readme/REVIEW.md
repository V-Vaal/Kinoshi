Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

# Revue du lot 4, second tour : docs (branche docs/readme-claims, commits fb01da3 et 3a0ecc3)

## Findings

1. **Historique de la revue.** Le premier tour, sur fb01da3, a rendu CHANGES_REQUESTED pour deux phrases inexactes. La première parlait de « droits d'auteur par défaut », alors que les contrats déclarent MIT. La seconde présentait le bilan comme « décrit » dans `docs/aidd/`, alors qu'il n'existe pas encore. Le commit 3a0ecc3 change exactement trois lignes de `README.md` et reprend les reformulations proposées.
2. **Licence : exacte.** Aucun fichier de licence n'est suivi. Les 10 fichiers `.sol`, tous dans `backend/contracts/` (`mocks/` et `interfaces/` compris), portent `SPDX-License-Identifier: MIT`. Aucun autre fichier suivi ne déclare de licence : pas d'en-tête SPDX hors `.sol`, pas de champ `license` dans les `package.json` ni à la racine des lockfiles. La phrase n'ajoute aucune licence, ce qui est conforme au plan.
3. **Bilan : exact.** `docs/aidd/` ne contient pas de `BILAN.md`. La phrase l'annonce au futur, ce qui concorde avec `docs/aidd/README.md` (« sera ajouté ») et avec le lot 12 du plan.
4. **Couverture : exacte, une nuance non bloquante.** « (92 tests, mocks exclus) » correspond à `skipFiles: ["mocks"]` dans `.solcover.js`. Le dossier exclu ne contient que les cinq jetons simulés ; `MockPriceFeed.sol`, placé dans `contracts/`, reste mesuré (100 %). Les 92 tests comptent aussi ceux des mocks. Au lot 10, « jetons simulés de `contracts/mocks/` exclus » serait plus précis. Remesurer au lot 7.
5. **Ensemble du diff : rien d'inexact.** Tous les points du plan sont traités :
   - « TDD » et « Mainnet prévu » sont retirés ; « > 90 % » devient les chiffres mesurés ;
   - « Code review obligatoire » cède la place à deux lignes sur l'expérience, avec un lien vers `docs/aidd/`, présent sur main ;
   - Contribution tient en une phrase exacte, et la Licence est corrigée ;
   - « Aucun déploiement sur le mainnet » est vrai : `hardhat.config.ts` ne déclare que `hardhat` et `sepolia`, et aucun dossier de déploiement n'est suivi.

   Seul `README.md` est modifié, sans information personnelle. Les deux commits portent `Co-Authored-By`.
6. **Lot 10, non bloquant : affirmations préexistantes fausses ou non prouvées.**
   - « Priorité à la sécurité » et « Vault ERC-4626 » : `redeem` n'appelle pas `_spendAllowance`, et `mint`, `maxWithdraw` et `previewRedeem` ne sont pas surchargés.
   - Réentrance : seul `redeem` est `nonReentrant`.
   - « Tests de sécurité » : la faille d'allowance n'est pas testée. `setAllocations` ne contrôle pas les doublons.
   - « NatSpec complète » n'est pas prouvé.
   - « Versioning sémantique » : aucun tag, ni local ni distant.
   - « Node.js 18+ » alors que la CI tourne en Node 22. `--network localhost` est donné sans `npx hardhat node`.
7. **Hors plan, à signaler dans le rapport final.** Le front accepte encore `NEXT_PUBLIC_CHAIN_ENV=Mainnet`, sans aucune adresse sur le mainnet. Ce n'est pas un déploiement.

## Test evidence

- **Couverture**, mesurée au premier tour dans un worktree temporaire détaché sur main (2212aa3, égal à origin/main). Node v24.13.1 faute de Node 22, écart consigné. `npm ci` rend rc 0. `npx hardhat coverage` rend rc 0, « 92 passing », et la ligne « All files » donne Lines 100 et Branch 80.33. Le diff ne touche que la documentation : la mesure reste valable, elle n'a pas été relancée.
- **Diffs.** `git diff --stat main...docs/readme-claims` ne montre que `README.md` (7 insertions, 17 suppressions). `git diff fb01da3 3a0ecc3` : 3 lignes modifiées, celles des constats 2 à 4.
- **Licence.** `git ls-tree -r --name-only docs/readme-claims | grep -i licen` est vide, comme `git grep -l SPDX-License-Identifier -- ':!*.sol'` (README et `docs/aidd/` exclus). Les 10 en-têtes `.sol` sont en MIT. `packages[""].license` est absent des deux lockfiles.
- **docs/aidd et remote.** `git ls-tree main docs/aidd/` : `02-secrets`, `03-ci`, `PLAN-RETENU.md` et `README.md`, sans `BILAN.md`. `ls-remote` sur `docs/*` est vide : rien n'est poussé.

## Verdict

**Verdict**: APPROVE

Les deux phrases bloquantes du premier tour sont corrigées et exactes. La précision sur les mocks est juste, et le diff entier est conforme au plan. Les constats 4, 6 et 7 relèvent du lot 10 ou du rapport final.
