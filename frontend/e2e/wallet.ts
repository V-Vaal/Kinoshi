import { test as base, expect } from '@playwright/test'

export const FORK_RPC_URL = 'http://127.0.0.1:8545'

// Script exécuté dans la page avant tout autre : il expose un wallet simulé
// (EIP-1193, annoncé en EIP-6963) relié au nœud local. Le compte est le premier
// compte déverrouillé du nœud Hardhat : aucune clé n'est manipulée ici.
const walletInitScript = () => {
  type Listener = (...args: unknown[]) => void
  const listeners = new Map<string, Set<Listener>>()
  const rpc = (
    window as unknown as {
      __e2eRpc: (method: string, params?: unknown[]) => Promise<unknown>
    }
  ).__e2eRpc
  const FLAG = 'e2e-wallet-connected'

  const firstAccount = async () => ((await rpc('eth_accounts')) as string[])[0]

  const provider = {
    isE2EWallet: true,
    request: async ({
      method,
      params,
    }: {
      method: string
      params?: unknown[]
    }) => {
      switch (method) {
        case 'eth_requestAccounts':
          localStorage.setItem(FLAG, '1')
          return [await firstAccount()]
        case 'eth_accounts':
          return localStorage.getItem(FLAG) === '1'
            ? [await firstAccount()]
            : []
        case 'wallet_switchEthereumChain':
        case 'wallet_addEthereumChain':
          return null
        case 'wallet_requestPermissions':
          localStorage.setItem(FLAG, '1')
          return [{ parentCapability: 'eth_accounts' }]
        case 'wallet_getPermissions':
          return localStorage.getItem(FLAG) === '1'
            ? [{ parentCapability: 'eth_accounts' }]
            : []
        case 'eth_sendTransaction':
          // Refus simulé dans le portefeuille : la valeur du drapeau est le rang de la
          // prochaine transaction à refuser (1 = la prochaine, 2 = la suivante, etc.)
          {
            const rank = Number(localStorage.getItem('e2e-reject-next') ?? 0)
            if (rank > 1) {
              localStorage.setItem('e2e-reject-next', String(rank - 1))
            } else if (rank === 1) {
              localStorage.removeItem('e2e-reject-next')
              throw Object.assign(new Error('User rejected the request.'), {
                code: 4001,
              })
            }
          }
          return rpc(method, params)
        default:
          return rpc(method, params)
      }
    },
    on: (event: string, listener: Listener) => {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event)!.add(listener)
    },
    removeListener: (event: string, listener: Listener) => {
      listeners.get(event)?.delete(listener)
    },
  }

  const info = Object.freeze({
    uuid: '00000000-0000-4000-8000-00000000e2e0',
    name: 'E2E Wallet',
    icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiI+PHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iNiIgZmlsbD0iIzYxQTI5MSIvPjwvc3ZnPg==',
    rdns: 'dev.kinoshi.e2e',
  })
  const announce = () =>
    window.dispatchEvent(
      new CustomEvent('eip6963:announceProvider', {
        detail: Object.freeze({ info, provider }),
      })
    )
  window.addEventListener('eip6963:requestProvider', announce)
  announce()
  ;(window as unknown as { ethereum: unknown }).ethereum = provider
}

export const test = base.extend({
  context: async ({ context }, use) => {
    // Les appels JSON-RPC du wallet simulé passent par Node : pas de CORS.
    let id = 0
    await context.exposeFunction(
      '__e2eRpc',
      async (method: string, params: unknown[] = []) => {
        const res = await fetch(FORK_RPC_URL, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
        })
        const json = (await res.json()) as {
          result?: unknown
          error?: { message: string; code?: number }
        }
        if (json.error) throw new Error(json.error.message)
        return json.result
      }
    )
    await context.addInitScript(walletInitScript)
    await use(context)
  },
})

export { expect }
