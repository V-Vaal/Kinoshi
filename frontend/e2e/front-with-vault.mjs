// Lance le front sur le port demandé, relié au Vault déployé par fork-with-vault.mjs
// (adresse lue dans backend/deployments/vault.sepolia.json). Utilisé par
// playwright.config.ts quand E2E_DEPLOY_VAULT=1.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'

const { vault } = JSON.parse(
  readFileSync(
    new URL('../../backend/deployments/vault.sepolia.json', import.meta.url),
    'utf-8'
  )
)
console.log('Front relié au Vault déployé sur le fork')
const front = spawn('npm', ['run', 'dev', '--', '--port', process.argv[2]], {
  detached: true,
  stdio: 'inherit',
  env: { ...process.env, NEXT_PUBLIC_VAULT_ADDRESS: vault },
})
function stop() {
  try {
    process.kill(-front.pid, 'SIGTERM')
  } catch {}
  process.exit(0)
}
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
front.on('exit', (code) => process.exit(code ?? 1))
