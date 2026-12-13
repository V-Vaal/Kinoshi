# Test de bout en bout

Un seul scénario, dans `portefeuille.spec.ts` : connexion du wallet, profil de risque, accès à `/portefeuille`, mint de mUSDC, dépôt de 100 USDC, retrait de 60 USDC, avec un contrôle des soldes sur la chaîne à chaque transaction. Des captures d'écran sont prises à chaque étape dans `e2e/screenshots/` (ignoré par git).

## Lancer

```bash
(cd backend && npm ci)    # le nœud de fork tourne par `npx hardhat` dans backend/
cd frontend
npm ci
npm run test:e2e
```

Le test démarre lui-même :

- un nœud Hardhat qui **forke Sepolia** 128 blocs (environ 25 minutes) avant son dernier bloc, sans bloc figé (`backend/hardhat.fork.config.ts`, chainId 11155111, donc les adresses déployées restent valides) ;
- le front en local sur le port 3100, relié à ce nœud par `NEXT_PUBLIC_RPC_URL_SEPOLIA=http://127.0.0.1:8545`.

Un fork neuf est créé à chaque exécution. Le wallet est simulé : un fournisseur EIP-1193, annoncé en EIP-6963 et injecté dans la page, relaie les requêtes vers le nœud local, dont le premier compte est déverrouillé. Aucune clé n'est manipulée.

## Prérequis

- Google Chrome installé (utilisé par défaut, aucun téléchargement). Pour le Chromium de Playwright : `npx playwright install chromium`, puis `E2E_BROWSER_CHANNEL=chromium npm run test:e2e`.
- Un accès à Internet, pour que le nœud lise l'état de Sepolia.
- Les ports 8545 et 3100 libres.

## Le RPC du fork

Le nœud lit l'état de Sepolia à la demande. Un RPC public qui n'est pas un nœud d'archive (par exemple publicnode) répond « historical state ... is not available » quelques secondes après le démarrage du fork. Le RPC par défaut est donc la passerelle publique de Tenderly, qui sert l'état historique sans clé. `FORK_RPC_URL=<url>` permet d'en choisir un autre.

Hardhat forke Sepolia 128 blocs en arrière (environ 25 minutes), pas sur le dernier bloc : un contrat déployé depuis moins de 25 minutes n'existe pas encore sur le fork (« returned no data ("0x") » sur son adresse). Après un déploiement, attendre avant de lancer le test.

Une erreur du type `missing trie node`, `header not found`, `state unavailable` ou un code 403 vient du RPC distant, pas du code : il suffit de relancer, ce qui crée un fork neuf.

## Répétition du déploiement du Vault

`E2E_DEPLOY_VAULT=1 npm run test:e2e` déploie d'abord le Vault du dépôt sur le fork, avec `backend/scripts/2-deploy.vault.sepolia.ts` (le compte du trésor est usurpé, aucune clé), relie le front à ce Vault par `NEXT_PUBLIC_VAULT_ADDRESS` et joue le même scénario contre lui. L'adresse déployée est écrite dans `backend/deployments/vault.sepolia.json` (ignoré par git).

## Limites

- Le test n'est pas lancé par la CI : un fork alimenté par un RPC public y serait trop instable.
- Le bouton « Max » du formulaire de retrait n'est pas utilisé : il remplit un montant arrondi qui peut dépasser le maximum réel et laisser le bouton « Retirer » désactivé (défaut de l'application, non corrigé ici).
- `E2E_DEBUG=1` affiche le journal du nœud et les messages de la console du navigateur.
