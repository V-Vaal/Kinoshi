import { BaseError, UserRejectedRequestError } from 'viem'

export const WALLET_REJECTED_MESSAGE =
  "Transaction refusée dans votre portefeuille. Aucun fonds n'a été débité."

/**
 * Indique si une erreur vient d'un refus de l'utilisateur dans son portefeuille
 * (fenêtre de signature fermée ou refusée), et non d'un échec de la transaction.
 */
export function isUserRejection(error: unknown): boolean {
  if (
    error instanceof BaseError &&
    error.walk((e) => e instanceof UserRejectedRequestError)
  ) {
    return true
  }
  const e = error as { code?: unknown; message?: unknown } | null
  if (!e || typeof e !== 'object') return false
  return (
    e.code === 4001 ||
    e.code === 'ACTION_REJECTED' ||
    (typeof e.message === 'string' &&
      /user rejected|user denied|rejected the request/i.test(e.message))
  )
}
