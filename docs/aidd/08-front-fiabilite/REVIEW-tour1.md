Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 8, `fix(front)`. Branche `fix/front-reliability` (b6ca41b, bd167a4), non poussée, diff `main...fix/front-reliability`. Checklists générale et web3 (transactions, événements) appliquées. Node v24.13.1 (écart consigné).

## Findings
1. **[Bloquant : affirmation fausse affichée]** `WALLET_REJECTED_MESSAGE` dit « Aucun fonds n'a été débité ». C'est faux si l'approve est minée puis le dépôt refusé, cas plausible où l'utilisateur ferme la seconde fenêtre. Prouvé sur fork avec une variante jetable du wallet simulé, qui refuse le 2e envoi : le message s'affiche alors que 100 mUSDC d'allowance restent accordés au Vault et que du gas a été payé. Correctif : texte commun « Transaction refusée dans votre portefeuille : elle n'a pas été envoyée. ». Dans `SimpleDepositForm`, un drapeau `approveMined`, posé après le reçu, ajoute « L'autorisation de dépense accordée au Vault reste active. ». La regex de l'E2E reste satisfaite.
2. **[Bloquant : écart au plan]** Le Scope prévoit un « échec explicite si l'approve est revert ». Ce n'est pas tenu. Le `waitForTransactionReceipt` de `@wagmi/core` 2.22.1 lève déjà `Error(reason)` quand `status === 'reverted'` : la branche `status !== 'success'` est du code mort. Même atteinte, elle ne servirait pas : le `catch` n'affiche que le mapping `Custom error`, et l'utilisateur lit « Erreur lors du dépôt. Veuillez réessayer. ». Le dépôt ne part pas, ce n'est donc pas une régression. Il ne faut pas pour autant envelopper toute erreur d'attente sous « l'approbation a échoué » : viem rejette aussi sur une erreur RPC (429 après les réessais, délai dépassé) alors que l'approve a pu être minée. Correctif :
   - attendre avec `getPublicClient(wagmiConfig).waitForTransactionReceipt({ hash: approveHash })` : viem rend un reçu `reverted` sans lever, ce qui rend vivant le test `status !== 'success'` ;
   - ce test lève `APPROVE_REVERTED`, « L'approbation a été refusée par le contrat : le dépôt n'a pas été envoyé. » ;
   - un try/catch autour de l'attente relève toute autre erreur en `APPROVE_UNCONFIRMED`, « Le dépôt n'a pas été envoyé : l'approbation n'a pas pu être confirmée. » ;
   - le `catch` affiche ces deux messages (`error.message === …`).
3. Reçu de l'approve : il est attendu sur `approveHash` avant le dépôt, la pause de 2 s a disparu et le `finally` remet `isLoading`. Avec une allowance suffisante, aucune approve n'est envoyée. Le double clic est sans effet : le bouton et le champ sont désactivés dès le clic. `deposit-error` reste cohérent, refus compris : VaultSummary remet `pendingDeposits` à 0. Notes non bloquantes :
   - wagmi met `timeout: 0` par défaut : une approve abandonnée bloque le bouton jusqu'au rechargement. Passer `timeout: 120_000`.
   - Si le compte change entre les deux envois, le dépôt part du nouveau compte (`deposit` tire les fonds de `msg.sender`) au profit de l'ancien `userAddress`. Il échoue à l'estimation si ce compte n'a pas d'allowance ; sinon, il débite le nouveau compte et crédite les parts à l'ancien, après signature. Le comportement est préexistant, mais la fenêtre est plus longue qu'avec la pause de 2 s. Passer `account: userAddress` à `writeContract`.
   - Une alerte rouge `destructive` accompagne le toast d'information.
4. `isUserRejection` est correct (voir les preuves). viem 2.58 convertit les codes 4001 et 5000 (WalletConnect) en `UserRejectedRequestError`, que `walk` retrouve sous les enveloppes. Aucun faux positif sur un revert. Limite : `walk` ne parcourt que les `BaseError`, le reste repose sur la regex. Le mint et le retrait affichent le même toast `info` et le même message, exact dans leur cas, à aligner sur le correctif 1.
5. mEQUITY : l'adresse est exacte (voir les preuves). Le changement est visible. Avec la clé en double, l'entrée mEQUITY écrasait mBONDS dans les maps à clés calculées. mBONDS (35 %) s'affichait donc « EQUITY », avec les prix de repli d'EQUITY (623.62 dans `useUserPortfolio`, 50 dans `useOraclePriceEvents`), et le vrai mEQUITY (30 %) s'affichait « UNKNOWN », avec un prix de repli de 1. Les libellés sont désormais justes, et les checksums exacts (les clés sont sensibles à la casse).
6. `fromBlock` : 12329585 est bien le bloc de création du Vault (voir les preuves), et les trois événements sont filtrés sur `user`, indexé. Il ne reste aucun `earliest` ni bloc 0 dans `frontend`. Avec `E2E_DEPLOY_VAULT=1`, le bloc reste valable : le Vault du fork est créé après lui. Il deviendrait faux si `NEXT_PUBLIC_VAULT_ADDRESS` (ignorée en production) visait un Vault plus ancien, comme 0xE175…1c1f. Note : prévoir une variable de bloc, ou `0n` quand l'adresse est forcée. Le commentaire « multipliait les requêtes » est inexact : `earliest` faisait une seule requête sur toute la chaîne. `useOraclePriceEvents` lit de `latest` à `latest`, si bien que l'historique des prix est presque toujours vide. C'est un défaut réel, mais déclaré hors périmètre. Enfin, la plage de `getLogs` croît d'environ 7 200 blocs par jour. Ce n'est pas une régression par rapport à `earliest`, mais c'est à surveiller selon la limite du RPC par défaut.
7. En-têtes : la syntaxe est conforme à la doc de Next 15.5 (Context7 `/vercel/next.js`, même exemple avec `source: '/(.*)'`). DENY ne casse rien : aucun connecteur ne passe par un iframe (le dialogue RainbowKit ne propose que les wallets injectés et Rabby), aucune Safe App n'est visée, et Vercel Live injecte ses propres iframes dans la page, que l'en-tête ne concerne pas. Pour `Permissions-Policy`, c'est le téléphone qui scanne le QR, pas la dApp. Pas de CSP, comme prévu.
8. E2E : le wallet simulé ne manipule aucune clé, il relaie vers le compte déverrouillé du nœud. `e2e-reject-next` n'existe que dans le script que Playwright injecte : 0 occurrence dans `.next`. Le refus testé tombe sur l'approve, car l'allowance du compte 0 est nulle sur Sepolia (lue) : le chemin du constat 1 n'est pas couvert. Ajouter un compteur au drapeau.
9. Le diff se limite aux 9 fichiers de PLAN.md. Les commits portent `Co-Authored-By`. Aucun secret.

## Test evidence
- Branche : `npm ci` ; `prettier --check` OK. Lint : 0 erreur, 32 avertissements (main en a aussi 32, mesuré dans un worktree). `tsc --noEmit` : 0 erreur. `next build` OK (6 routes). Gate de secrets : 0 fichier.
- `next start` sur 127.0.0.1:3210 : `/`, `/portefeuille` et `/_next/static/chunks/webpack-….js` répondent 200 avec les quatre en-têtes, sans CSP. Serveur arrêté par son PGID, port libéré.
- E2E sur la branche, au premier plan. Passe 1 : échec à l'étape 1 (connexion, l'URL reste `/`), une étape que le lot ne modifie pas. Cause probable, non prouvée : une compilation à froid après mon build. Ce n'était pas une erreur de fork, le cas de relance prévu : je l'ai quand même relancée une fois, et les trois exécutions suivantes ont toutes passé la connexion. Passe 2 : `1 passed` en 29,1 s ; la capture 05-depot-refuse montre l'alerte et le toast « Dépôt annulé ».
- Avant (worktree de main, avec `wallet.ts` et le spec de la branche) : échec attendu sur `getByText(/Transaction refusée…/)` après 30 s. La page affiche « Erreur lors du dépôt. Veuillez réessayer. ».
- Variante jetable (refus du 2e envoi) : `allowance=100e18`, `ethSpentWei=46964000516604`, message « Aucun fonds n'a été débité » visible.
- Lectures on-chain (publicnode) :
  - 0xEaB7…60a3 : 4 067 octets de code, `symbol()` mEQUITY, `name()` Mock Equity ;
  - `getAllocations()` identique sur 0xE175…1c1f et 0xD11B…2088 (GOLD 20 %, BTC 15 %, BONDS 35 %, EQUITY 0xEaB7 30 %), même adresse dans `3-verify-deployment.ts` ;
  - bloc 12329585 : tx 0x1db4b538… de 0x2491…cb49, `to` nul, nonce 207, succès, `contractAddress` = 0xD11B…2088 = CREATE(0x2491, 207). Aucune tx de ce compte aux blocs 12329584 et 12329586.
- `isUserRejection` (Node, import direct du .ts) :
  - true pour `UserRejectedRequestError` nu, le même encapsulé dans `TransactionExecutionError` puis `ContractFunctionExecutionError`, `{code:4001}`, `{code:5000}`, `ACTION_REJECTED` et « User denied transaction signature » ;
  - false pour un revert `Paused()`, `execution reverted`, `InternalRpcError`, `unknown reason` et null.
- Nettoyage : worktree retiré puis `prune`, aucun processus restant, ports 8545, 3100 et 3210 libres, `git status` propre.

## Verdict
**Verdict**: CHANGES_REQUESTED

- Requis : 1 (message de refus) et 2 (revert de l'approve).
- Recommandé : tester dans l'E2E le refus après approve, avec un compteur sur le drapeau.
- Au second tour, je rejoue moi-même la variante jetable.
- Le reste peut fusionner tel quel.
