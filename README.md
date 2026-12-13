# Kinoshi

[![Backend](https://github.com/V-Vaal/Kinoshi/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/V-Vaal/Kinoshi/actions/workflows/backend-ci.yml)
[![Frontend](https://github.com/V-Vaal/Kinoshi/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/V-Vaal/Kinoshi/actions/workflows/frontend-ci.yml)

Un Vault ERC-4626 qui, pour chaque dépôt en USDC, crée l'équivalent en quatre actifs réels tokenisés simulés (or, bitcoin, obligations, actions) selon une allocation fixée par l'administrateur (un profil de risque est demandé, mais seule la stratégie « Équilibrée » existe), avec une DApp Next.js pour déposer et retirer. Démo : <https://kinoshiio.vercel.app> (réseau Sepolia).

| Accueil | Portefeuille | Dépôt |
|---|---|---|
| ![Accueil](docs/images/accueil.png) | ![Portefeuille](docs/images/portefeuille.png) | ![Dépôt](docs/images/depot.png) |

Captures prises par le test E2E : la deuxième à l'arrivée sur la page, pendant le chargement des soldes (« ... ») ; la troisième juste après le dépôt, avant le rafraîchissement des données (« Aucun actif RWA trouvé », valeur « ... »).

## Statut

Projet de formation (Alyra, 2025), **sur testnet uniquement, non audité**. Les actifs sont des mocks dont `mint` et `burn` sont publics et l'oracle de prix est un contrat modifiable : aucune valeur réelle n'est en jeu et rien ici ne doit servir à investir.

## Architecture

- `backend/` : contrats Solidity 0.8.28 (Hardhat, OpenZeppelin 5.6).
  - `Vault.sol`, un ERC-4626 avec `AccessControl`, `Pausable` et `ReentrancyGuard`. `totalAssets` vient des allocations valorisées par l'oracle. `redeem` est personnalisé (frais de sortie, brûle les actifs tokenisés) et `withdraw`, `mint` sont désactivés.
  - `TokenRegistry.sol`, `MockPriceFeed.sol` et cinq mocks (USDC, or, BTC, obligations, actions).
- `frontend/` : Next.js 15 (App Router), wagmi 2, viem 2, RainbowKit, Tailwind 4.
- `docs/aidd/` : plans et revues de la maintenance de décembre 2026 (voir plus bas).

## Contrats sur Sepolia

| Contrat | Adresse | Vérification |
|---|---|---|
| **Vault** (bloc 12329585) | [`0xD11BE69bf4ddB386D7c7fd44f6852C485a192088`](https://sepolia.etherscan.io/address/0xD11BE69bf4ddB386D7c7fd44f6852C485a192088) | [Sourcify](https://repo.sourcify.dev/11155111/0xD11BE69bf4ddB386D7c7fd44f6852C485a192088) |
| TokenRegistry | [`0x9D174cF76CAFFB271a02D92E83A259b8455E327C`](https://sepolia.etherscan.io/address/0x9D174cF76CAFFB271a02D92E83A259b8455E327C) | [Sourcify](https://repo.sourcify.dev/11155111/0x9D174cF76CAFFB271a02D92E83A259b8455E327C) |
| MockPriceFeed | [`0x3bdD022F03961DB8AfB9dD11daFc93AE2dc00a7C`](https://sepolia.etherscan.io/address/0x3bdD022F03961DB8AfB9dD11daFc93AE2dc00a7C) | [Sourcify](https://repo.sourcify.dev/11155111/0x3bdD022F03961DB8AfB9dD11daFc93AE2dc00a7C) |
| mUSDC | [`0x779Ac1DbfA515735584946dE0B63E7Ff5Bc7A743`](https://sepolia.etherscan.io/address/0x779Ac1DbfA515735584946dE0B63E7Ff5Bc7A743) | [Sourcify](https://repo.sourcify.dev/11155111/0x779Ac1DbfA515735584946dE0B63E7Ff5Bc7A743) |
| mGOLD | [`0x20bb92Cb9C356e044E64Ad3b92BFb29e61bEfBf6`](https://sepolia.etherscan.io/address/0x20bb92Cb9C356e044E64Ad3b92BFb29e61bEfBf6) | [Sourcify](https://repo.sourcify.dev/11155111/0x20bb92Cb9C356e044E64Ad3b92BFb29e61bEfBf6) |
| mBTC | [`0x515ae1E0d488AC39309289fa6a9d25425f3e29c7`](https://sepolia.etherscan.io/address/0x515ae1E0d488AC39309289fa6a9d25425f3e29c7) | [Sourcify](https://repo.sourcify.dev/11155111/0x515ae1E0d488AC39309289fa6a9d25425f3e29c7) |
| mBONDS | [`0xDA5e992bE6DeBaB5DD117c1D159AF9ac5d9C36Ba`](https://sepolia.etherscan.io/address/0xDA5e992bE6DeBaB5DD117c1D159AF9ac5d9C36Ba) | [Sourcify](https://repo.sourcify.dev/11155111/0xDA5e992bE6DeBaB5DD117c1D159AF9ac5d9C36Ba) |
| mEQUITY | [`0xEaB742DAF3cCcd542e6608893AEf5AE1BCE760a3`](https://sepolia.etherscan.io/address/0xEaB742DAF3cCcd542e6608893AEf5AE1BCE760a3) | [Sourcify](https://repo.sourcify.dev/11155111/0xEaB742DAF3cCcd542e6608893AEf5AE1BCE760a3) |

Les huit contrats sont vérifiés sur Sourcify (correspondance exacte, pour ceux de 2025, recompilés depuis les sources du commit cb4d475, identiques à celles du dernier commit avant le déploiement du 21 juillet 2025). Aucun ne l'est sur Etherscan : son formulaire de vérification est derrière un contrôle anti-robot que l'expérience ne contourne pas. L'ancien Vault (`0xE1752CB99678b5f2679A2Ae23CC479447FA01c1f`) est **abandonné** : voir l'historique de sécurité.

## Tester sur Sepolia

1. Installer un wallet (MetaMask) et obtenir de l'ETH Sepolia sur un faucet public, par exemple <https://faucets.chain.link/sepolia>.
2. Ouvrir la démo, connecter le wallet sur le réseau Sepolia (chainId 11155111) et renseigner son profil de risque.
3. Sur « Portefeuille », cliquer sur « Obtenir 1000 USDC (test) » : le mock mUSDC est mintable librement.
4. Déposer au moins 50 USDC (deux transactions : approbation, puis dépôt), puis retirer (50 USDC au minimum également). Le retrait applique des frais de sortie de 0,5 %.

## Lancer en local

Prérequis : Node.js 22 et npm 10.

```bash
(cd backend && npm ci && npx hardhat test)     # 105 tests
(cd frontend && npm ci && cp .env.example .env.local && npm run dev)
```

Le front lit les contrats de Sepolia ; `NEXT_PUBLIC_RPC_URL_SEPOLIA` permet d'indiquer un RPC. Les ABI se régénèrent avec `cd backend && npm run copyabis`. `npm run deploy:sepolia` (dans `backend/`) est le script du redéploiement de décembre 2026, réservé au compte administrateur `0x2491…cb49` : il recopie la configuration de l'ancien Vault et ne sert pas à un déploiement générique.

**Test de bout en bout** : `cd frontend && npm run test:e2e` joue le parcours complet (connexion, profil, mint, dépôt, refus de wallet, retrait) dans Chrome sur un fork local de Sepolia, avec un wallet simulé. Détails et limites dans [`frontend/e2e/README.md`](frontend/e2e/README.md).

## Tests et couverture

105 tests Hardhat sur les contrats ; `npx hardhat coverage` mesure 100 % des lignes et 82,26 % des branches (mocks exclus). La CI (Node 22) lance prettier, `tsc`, les tests, le lint et le build. Ces mesures ne remplacent pas un audit.

## Limites connues

- **Non audité** ; mocks publics, oracle modifiable, aucun déploiement sur mainnet.
- Défauts de `redeem` **non corrigés** : le rachat total peut être bloqué par un changement de prix de l'oracle ou par un `burn` public d'un mock ; un don à un Vault vide permet d'inflater le prix de la part (la victime reçoit 0 part) ; `redeem` n'émet pas l'événement ERC-4626 `Withdraw` ; `maxRedeem` ne passe pas à 0 en pause.
- La page `/admin` n'est protégée que côté client (affichage). Les écritures restent protégées on-chain : rôles `AccessControl` sur le Vault, `Ownable` sur le TokenRegistry et le MockPriceFeed. Trois appels de `/admin` visent des fonctions absentes des ABI (`toggleTokenStatus`, `withdrawTreasury`, `treasuryBalance`) : l'activation d'un token et le transfert de trésorerie ne peuvent pas fonctionner, et le solde de trésorerie affiche toujours 0.
- Admin : un seul compte (EOA), sans timelock ; `accrueManagementFee` n'a pas de plafond (l'admin peut créer autant de parts qu'il veut, une fois par jour) ; `setAllocations` accepte les doublons ; `setFeeReceiver` et `setTokenActive` n'émettent pas d'événement.
- Conception de démonstration : `redeem` minte l'USDC versé au lieu de rendre les dépôts, qui restent dans le Vault hors de `totalAssets` ; l'oracle n'a pas de date de fraîcheur ; l'optimizer du compilateur est désactivé.
- Front : le bouton « Max » du retrait peut laisser « Retirer » désactivé ; un changement de compte entre l'approbation et le dépôt n'est pas détecté ; l'historique des prix de l'oracle est presque vide ; `npm run copy-abis` du front vise un mauvais chemin (utiliser celui du backend) ; `hardhat verify` ne vérifie plus sur Sourcify (hardhat-verify 2.1.4 appelle son API v1, supprimée) ; sur Etherscan, il demande une clé d'API (non testé).
- Pas de CSP : les en-têtes de sécurité sont posés, mais une politique stricte demande un réglage avec les connecteurs de wallet.

## Historique de sécurité

- 2025 : une clé privée de test (compte `0x88FF…`, sans rôle admin sur le Vault, désormais abandonné) et une clé d'API Alchemy ont été publiées dans le dépôt, publiques depuis le 21/07/2025. Elles sont retirées du code en décembre 2026, mais restent dans l'historique git ; la clé Alchemy reste à révoquer.
- Décembre 2026 : la faille de `redeem` (rachat des parts d'un tiers sans allowance) est corrigée et le Vault redéployé à une nouvelle adresse, l'ancien étant abandonné ; voir la [PR #35](https://github.com/V-Vaal/Kinoshi/pull/35). Signalement d'une faille : voir [`SECURITY.md`](SECURITY.md).

## Maintenance de décembre 2026 (AIDD-Flow)

La maintenance de décembre 2026 est une expérience menée avec AIDD-Flow **sans relecture humaine**, dans un cadre fixé à l'avance : un plan par lot, une revue indépendante par un autre agent, puis une fusion décidée par l'agent exécutant si les règles sont remplies (revue APPROVE, CI et prévisualisation vertes, test de bout en bout ou son repli pour les lots qui touchent le front ou les contrats, gates AIDD-Flow passés). Plans et revues sont dans [`docs/aidd/`](docs/aidd/) ; le bilan y sera ajouté à la fin du chantier. Le projet de 2025 n'a pas été construit avec AIDD-Flow.

## Licence

Aucun fichier de licence dans le dépôt. Les sources de `backend/contracts/` portent l'en-tête `SPDX-License-Identifier: MIT` ; le reste du code ne déclare aucune licence.
