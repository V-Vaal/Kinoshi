Plan : Claude Opus · Exécution : Claude Sonnet · Revue : Claude Opus (agent indépendant) · Fusion : règles fixées par Val, sans relecture humaine

Lot 8, `fix(front)`. Branche `fix/front-reliability`, non poussée. Le tour 1 a porté sur bd167a4 (b6ca41b, bd167a4) et rendu CHANGES_REQUESTED. Le tour 2 porte sur 2dadbd5 (b7e461f, 2dadbd5). Checklists générale et web3 appliquées. Node v24.13.1 (écart consigné).

## Findings
### Tour 1 (bd167a4), résumé
1. **[Bloquant]** « Aucun fonds n'a été débité » était faux après une approve minée suivie d'un dépôt refusé. Mesuré : allowance de 100 mUSDC restante et gas payé.
2. **[Bloquant, écart au plan]** Le revert de l'approve n'était pas explicite. Le `waitForTransactionReceipt` de wagmi lève une erreur sur un reçu `reverted` : la branche de statut était morte et le message restait générique.
3. Conformes et prouvés :
   - mEQUITY = 0xEaB7…60a3 (`symbol()` mEQUITY, présent dans `getAllocations()` des deux Vaults) ; mBONDS ne s'affiche plus « EQUITY », ni mEQUITY « UNKNOWN ».
   - `vaultDeploymentBlock` = bloc de création de 0xD11B…2088 (tx 0x1db4b538…, nonce 207) ; plus aucun `earliest` ; valable avec `E2E_DEPLOY_VAULT=1`.
   - `isUserRejection` couvre 4001, 5000, `walk` et la regex, sans faux positif sur un revert.
   - Les quatre en-têtes sont conformes à la doc Next 15.5, sans gêne pour les connecteurs (wallets injectés et Rabby).
   - Wallet simulé sans clé ; drapeau absent du build.
### Tour 2 (2dadbd5)
4. **Point 1 corrigé.** Le message commun devient « Transaction refusée dans votre portefeuille : elle n'a pas été envoyée. », exact pour le dépôt, le retrait et le mint. Dans `SimpleDepositForm`, `approveMined` (local au clic, posé après un reçu `success`) ajoute « L'autorisation de dépense accordée au Vault reste active. ». L'ancien texte n'apparaît plus nulle part.
5. **Point 2 corrigé.**
   - `getPublicClient(wagmiConfig).waitForTransactionReceipt({ timeout: 120_000 })` : viem rend un reçu `reverted` sans lever d'erreur, la branche de statut est donc vivante.
   - Un revert donne une `DepositFlowError` au message exact : le dépôt n'est pas envoyé et le message ne dit rien des frais.
   - Une erreur d'attente (RPC, délai dépassé, client absent) donne le message neutre, et `approveMined` reste à false : c'est juste, puisque l'issue est inconnue.
   - `DepositFlowError` n'est pas prise pour un refus, et le `finally` remet le bouton. Le délai de 120 s règle aussi ma note du tour 1 sur l'attente sans fin.
6. **E2E.** Le drapeau devient un rang (absent : 0 ; non numérique : ignoré). Le scénario couvre désormais le refus à l'approve, le refus du dépôt après une approve minée et le dépôt sans approve quand l'allowance suffit déjà (3e clic). Le drapeau reste propre au script injecté : 0 occurrence dans `.next`.
7. Les deux commits ne touchent que 4 fichiers déjà listés dans PLAN.md (9 au total sur la branche). `Co-Authored-By` présent. Aucun secret.
8. Notes restantes, non bloquantes, à consigner comme limites connues :
   - changement de compte entre l'approve et le dépôt (passer `account: userAddress`) ;
   - alerte rouge `destructive` affichée avec un toast d'information ;
   - `useOraclePriceEvents` lit de `latest` à `latest` (hors périmètre) ;
   - `vaultDeploymentBlock` n'est pas lié à `NEXT_PUBLIC_VAULT_ADDRESS` (mode dev seulement) ;
   - la plage de `getLogs` croît d'environ 7 200 blocs par jour.

## Test evidence
### Tour 1
- Gates sur bd167a4 : prettier OK, lint à 0 erreur et 32 avertissements (32 aussi sur main), `tsc` et build OK, gate de secrets à 0 fichier.
- `next start` sur le port 3210 : les 4 en-têtes sont présents sur `/`, `/portefeuille` et `/_next/static/…js`.
- E2E de la branche : la 1re passe échoue à la connexion, une étape que le lot ne modifie pas ; la 2e réussit (`1 passed`). Sur main avec le spec de la branche : échec attendu sur « Transaction refusée », la page affichant « Erreur lors du dépôt ». Variante avec refus du 2e envoi : `allowance=100e18`, gas payé, ancien message visible.
### Tour 2
- Gates sur 2dadbd5 :
  - `npm ci`, prettier OK, lint à 0 erreur et 32 avertissements, `tsc --noEmit` à 0 erreur, `next build` OK (avertissement préexistant de `@metamask/sdk` sur async-storage) ;
  - les nouveaux messages sont dans le bundle, sans aucune occurrence de `e2e-reject-next`, `__e2eRpc` ni `isE2EWallet` ; gate de secrets à 0 fichier.
- E2E officiel, au premier plan, du premier coup : `1 passed` (18,4 s). La capture `05-depot-refuse-apres-approve` montre l'alerte et le toast « …reste active ».
- Variante jetable : worktree de 2dadbd5, nœud en `throwOnTransactionFailures: false`, wallet qui force spender = 0 ou renvoie un hash inconnu. Le scénario complet suit (`1 passed`, 2,3 min) :
  - `REVIEW-REVERT` : `receiptStatus=reverted`, message « L'autorisation de dépense a échoué sur la chaîne », `usdcUnchanged=true`, `allowance=0`, `depositSent=false` ;
  - `REVIEW-TIMEOUT` : message neutre après 120 s, `usdcUnchanged=true`, `buttonEnabled=true` ;
  - `REVIEW-RANK2` : `allowance=100e18`, `ethSpentWei=46964000375712`, message « reste active », ancien texte absent (0).
- Nettoyage : worktree retiré puis `prune`, stash vide, aucun processus restant, ports 8545, 3100 et 3210 libres, `git status` propre. Rien n'est commité ni poussé.

## Verdict
**Verdict**: APPROVE

Les deux bloquants du tour 1 sont corrigés et mesurés, sans régression. Les notes du point 8 relèvent des limites connues de la PR.
