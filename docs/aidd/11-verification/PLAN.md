# Plan lot 11 : vérification des contrats de 2025 et réglages du dépôt

## Goal
Rendre vérifiable le code des contrats déployés en 2025 (Sourcify), régler le dépôt GitHub comme prévu, supprimer les 15 branches fusionnées de la liste, et n'afficher dans le README que les vérifications réellement obtenues.

## Scope
- Sourcify (API v2, sans clé) : TokenRegistry, MockPriceFeed, mUSDC, mGOLD, mBTC, mBONDS, mEQUITY, recompilés depuis le commit cb4d475 (21 juillet 2025 : Solidity 0.8.28, EVM paris, optimizer désactivé, OpenZeppelin 5.3.0 verrouillé par son lockfile), dans un répertoire extrait hors du dépôt. Le bytecode déployé a été comparé avant envoi : identique pour le registre et l'oracle, un seul octet différent pour les mocks, dans la référence immutable de `_customDecimals`.
- Etherscan : non tenté. Le formulaire est derrière le contrôle Cloudflare déjà rencontré au lot 7, qui est une règle d'arrêt pour cette action.
- `README.md` : tableau des contrats avec lien Sourcify pour chacun des huit, phrase sur Etherscan.
- Réglages via `gh api` : topics (`erc-4626`, `solidity`, `hardhat`, `nextjs`, `wagmi`), `delete_branch_on_merge`, `has_projects` désactivé, signalement privé de vulnérabilités (déjà activé au lot 10).
- Suppression des 15 branches listées, après `git merge-base --is-ancestor` contre `origin/main`.

## Out-of-scope
Protection de `main` (appliquée en dernier, après le bilan), vérification de l'ancien Vault, Etherscan, les PR Dependabot ouvertes.

## Files to touch
`README.md` seulement dans le dépôt ; les réglages et les branches sont côté GitHub.

## Steps
1. Extraire `backend` au commit cb4d475 (git archive), `npm ci --ignore-scripts`, compiler, comparer le bytecode à `eth_getCode`.
2. Soumettre à Sourcify, lire les statuts.
3. Mettre le README à jour, appliquer les réglages, supprimer les branches.

## Tests / Checks
- Statut `exact_match` (exécution et création) par l'API v2 de Sourcify pour les huit contrats (la page repo.sourcify.dev répond 200 pour toute adresse : elle ne prouve rien) ; réglages relus par `gh api` ; 15 branches absentes, 27 branches restantes, aucune autre touchée.
- Gate de secrets à 0.

## Rollback
README : `git revert`. Topics et réglages : réversibles par `gh api`. Les branches supprimées l'ont été après vérification qu'elles sont ancêtres de `main` : leurs commits restent dans `main`.
