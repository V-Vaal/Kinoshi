// Répétition du déploiement : lance le nœud qui forke Sepolia, y déploie le Vault
// corrigé avec backend/scripts/2-deploy.vault.sepolia.ts (le trésor est usurpé,
// aucune clé), puis reste actif. Utilisé par playwright.config.ts quand
// E2E_DEPLOY_VAULT=1. À lancer depuis backend/.
import { spawn } from 'node:child_process'

const debug = Boolean(process.env.E2E_DEBUG)
const node = spawn(
  'npx',
  [
    'hardhat',
    'node',
    '--config',
    'hardhat.fork.config.ts',
    '--hostname',
    '127.0.0.1',
    '--port',
    '8545',
  ],
  { detached: true, stdio: ['ignore', 'pipe', 'pipe'] }
)

function stop() {
  try {
    process.kill(-node.pid, 'SIGTERM')
  } catch {}
  process.exit(0)
}
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
node.on('exit', (code) => process.exit(code ?? 1))

let ready = false
node.stdout.on('data', (chunk) => {
  if (debug) process.stdout.write(chunk)
  if (
    !ready &&
    /Started HTTP and WebSocket JSON-RPC server/.test(chunk.toString())
  ) {
    ready = true
    const deploy = spawn(
      'npx',
      [
        'hardhat',
        'run',
        'scripts/2-deploy.vault.sepolia.ts',
        '--network',
        'localhost',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    )
    let out = ''
    deploy.stdout.on('data', (d) => (out += d))
    deploy.stderr.on('data', (d) => (out += d))
    deploy.on('exit', (code) => {
      if (code !== 0) {
        console.error('Échec du déploiement du Vault sur le fork :\n' + out)
        stop()
      }
      console.log('Vault déployé sur le fork')
    })
  }
})
node.stderr.on('data', (chunk) => debug && process.stderr.write(chunk))
