# Plan lot 8 : fix(front), fiabilité des transactions et en-têtes de sécurité

## Goal
Rendre le dépôt fiable (reçu de l'approve au lieu d'une pause), clarifier le refus dans le wallet, corriger l'adresse de mEQUITY, lire les journaux à partir du bloc de déploiement et ajouter des en-têtes de sécurité HTTP.

## Scope
- `SimpleDepositForm` : `waitForTransactionReceipt` sur l'approve, échec explicite si l'approve est revert.
- `utils/walletErrors.ts` : détection d'un refus utilisateur (viem `UserRejectedRequestError`, code 4001, `ACTION_REJECTED`), message clair et toast d'information dans le dépôt, le retrait et le mint.
- `constants/index.ts` : mEQUITY = `0xEaB7…60a3` (c'était l'adresse de mBONDS) et `vaultDeploymentBlock` = 12329585 ; `useVaultUserEvents` lit depuis ce bloc.
- `next.config.ts` : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. Pas de CSP.
- E2E : le wallet simulé peut refuser la prochaine transaction, le scénario le vérifie avant le dépôt.

## Out-of-scope
- CSP, pause de 2 secondes du mint (refresh), `fromBlock: 'latest'` de `useOraclePriceEvents`, nettoyage du code mort et des logs (lot 9), le défaut du bouton « Max ».

## Files to touch
`frontend/components/{SimpleDepositForm,SimpleRedeemForm,MintMockUSDC}.tsx`, `frontend/utils/walletErrors.ts`, `frontend/constants/index.ts`, `frontend/hooks/useVaultUserEvents.ts`, `frontend/next.config.ts`, `frontend/e2e/{wallet.ts,portefeuille.spec.ts}`.

## Steps
1. Adresse de mEQUITY et bloc de déploiement dans les constantes, `fromBlock` des journaux.
2. Reçu de l'approve et refus de wallet dans les trois formulaires.
3. En-têtes de sécurité, contrôlés sur un build de production local.
4. Scénario E2E étendu (refus puis dépôt accepté), revue, PR, contrôle des en-têtes du preview dans Chrome.

## Tests / Checks
- Front : prettier, lint (0 erreur), `tsc`, build. E2E vert (6 captures + celle du refus) sur le Vault réel.
- En-têtes : `next start` local, puis réponse du preview et de la production dans Chrome.

## Rollback
`git revert` du squash. Les en-têtes se retirent seuls en vidant `headers()`.
