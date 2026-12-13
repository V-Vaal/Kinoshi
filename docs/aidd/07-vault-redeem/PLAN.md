# Plan lot 7 : fix(contracts), faille de redeem, conformité ERC-4626, redéploiement du Vault

## Goal
Corriger le Vault (rachat de parts d'un tiers sans allowance, mint qui contourne la pause et l'allocation, fonctions max* et previewRedeem inexactes), réparer le script de déploiement, répéter le déploiement sur un fork de Sepolia, puis, si la clé est disponible, déployer le Vault corrigé sur Sepolia et le brancher au front.

## Scope
- 7a : tests rouges d'abord (commit séparé), puis `_spendAllowance` dans `redeem`, `mint` qui revert (`MintNotSupported`), `maxMint` et `maxWithdraw` à 0, `previewRedeem` nette des frais de sortie.
- Script `backend/scripts/2-deploy.vault.sepolia.ts` : ne déploie que le Vault, lit asset, registre, oracle, label, allocations, frais et destinataire des frais sur l'ancien Vault (on-chain), treasury `0x2491…cb49`, reprise possible, adresses écrites hors git.
- Répétition sur un fork : le script usurpe le trésor, `E2E_DEPLOY_VAULT=1` rejoue le scénario E2E contre ce Vault (`NEXT_PUBLIC_VAULT_ADDRESS`).
- 7b (après APPROVE de 7a) : contrôle de la clé, un seul déploiement réel, contrôles on-chain, vérification Sourcify et Etherscan, nouvelle adresse et ABI dans le front, seconde revue.

## Out-of-scope
- Autres correctifs du Vault (pause de `maxDeposit`, bootstrap, frais de gestion, `convertToAssets`, oracle), fiabilité du front (lot 8), README et `deploy:sepolia` (lot 10), vérification des contrats de 2025 (lot 11).

## Files to touch
`backend/contracts/Vault.sol`, `backend/contracts/errors.sol`, `backend/test/Vault.erc4626.test.ts`, `backend/scripts/2-deploy.vault.sepolia.ts`, `backend/.gitignore`, `frontend/constants/index.ts`, `frontend/playwright.config.ts`, `frontend/e2e/*`, `frontend/.env.example`. En 7b : `frontend/constants/index.ts` et l'ABI copiée par `copyabis`.

## Steps
1. Écrire les tests qui démontrent les défauts, les voir échouer (9 sur 11), les commiter.
2. Corriger le Vault, tests au vert, couverture remesurée.
3. Lire l'ancien Vault sur un fork, écrire le script, le répéter, rejouer l'E2E contre le Vault déployé.
4. Revue indépendante (APPROVE exigé avant 7b), puis 7b ou le repli.

## Tests / Checks
- Hardhat : 103 tests (92 existants + 11 nouveaux), couverture 100 % des lignes, 80,65 % des branches (80,33 % avant).
- Front : prettier, lint, `tsc`, build. E2E par défaut et avec `E2E_DEPLOY_VAULT=1`.
- 7b : lectures on-chain (rôles admin, allocations et frais identiques à l'ancien Vault, `paused` à false), vérification du code.

## Rollback
`git revert` du squash côté dépôt. Un Vault déployé ne se retire pas : l'ancien Vault reste la référence tant que le front pointe vers lui, et un Vault abandonné est simplement laissé de côté.
