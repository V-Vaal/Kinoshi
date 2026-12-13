import { defineConfig } from '@playwright/test'

const FRONT_PORT = 3100
const FORK_URL = 'http://127.0.0.1:8545'

// E2E_DEPLOY_VAULT=1 : répétition du déploiement. Le Vault corrigé est déployé sur le
// fork par le script du backend, et le front est relié à ce Vault.
const deployVault = Boolean(process.env.E2E_DEPLOY_VAULT)

// Test de bout en bout : un nœud Hardhat qui forke Sepolia (fork neuf à chaque
// lancement, 128 blocs avant le dernier) et le front en local relié à ce nœud.
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/test-results',
  timeout: 240_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${FRONT_PORT}`,
    // Chrome du système par défaut (aucun téléchargement) ; E2E_BROWSER_CHANNEL=chromium
    // utilise le Chromium de Playwright après `npx playwright install chromium`.
    channel: process.env.E2E_BROWSER_CHANNEL ?? 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      name: 'fork',
      command: deployVault
        ? 'node ../frontend/e2e/fork-with-vault.mjs'
        : 'npx hardhat node --config hardhat.fork.config.ts --hostname 127.0.0.1 --port 8545',
      cwd: '../backend',
      wait: {
        stdout: deployVault
          ? /Vault déployé sur le fork/
          : /Started HTTP and WebSocket JSON-RPC server/,
      },
      // E2E_DEBUG=1 affiche le journal du nœud (requêtes JSON-RPC)
      stdout: process.env.E2E_DEBUG ? 'pipe' : 'ignore',
      timeout: 120_000,
      reuseExistingServer: false,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 2_000 },
    },
    {
      name: 'front',
      command: deployVault
        ? `node e2e/front-with-vault.mjs ${FRONT_PORT}`
        : `npm run dev -- --port ${FRONT_PORT}`,
      url: `http://127.0.0.1:${FRONT_PORT}`,
      timeout: 180_000,
      reuseExistingServer: false,
      env: {
        NEXT_PUBLIC_RPC_URL_SEPOLIA: FORK_URL,
        NEXT_PUBLIC_CHAIN_ENV: 'sepolia',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      gracefulShutdown: { signal: 'SIGTERM', timeout: 2_000 },
    },
  ],
})
