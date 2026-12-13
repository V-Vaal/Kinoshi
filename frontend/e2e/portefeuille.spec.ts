import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createPublicClient, http, parseAbi } from 'viem'
import { sepolia } from 'viem/chains'
import { mockTokenAddresses, vaultAddress } from '../constants'
import { test, expect, FORK_RPC_URL } from './wallet'

const SCREENSHOTS = path.join(__dirname, 'screenshots')
const shot = (name: string) => ({
  path: path.join(SCREENSHOTS, `${name}.png`),
  fullPage: true,
})

const erc20Abi = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
])

const client = createPublicClient({
  chain: sepolia,
  transport: http(FORK_RPC_URL),
})

const usdc = mockTokenAddresses.mUSDC as `0x${string}`
// E2E_DEPLOY_VAULT=1 : le Vault testé est celui que le script du backend vient de
// déployer sur le fork (adresse écrite dans backend/deployments/vault.sepolia.json)
const vault = (
  process.env.E2E_DEPLOY_VAULT
    ? JSON.parse(
        readFileSync(
          path.join(__dirname, '../../backend/deployments/vault.sepolia.json'),
          'utf-8'
        )
      ).vault
    : vaultAddress
) as `0x${string}`

const balanceOf = (token: `0x${string}`, owner: `0x${string}`) =>
  client.readContract({
    address: token,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [owner],
  })

// Un seul scénario : connexion, profil de risque, accès à /portefeuille,
// mint de mUSDC, dépôt, retrait, avec un contrôle des soldes sur la chaîne.
test('connexion, profil, portefeuille, mint, dépôt et retrait', async ({
  page,
}) => {
  // E2E_DEBUG=1 : erreurs et journaux de la page dans la sortie du test
  if (process.env.E2E_DEBUG) {
    page.on('console', (msg) => {
      if (['error', 'warning', 'log'].includes(msg.type()))
        console.log(`[page:${msg.type()}]`, msg.text().slice(0, 300))
    })
    page.on('pageerror', (err) => console.log('[pageerror]', err.message))
  }

  // 1. Accueil et connexion du wallet simulé
  await page.goto('/')
  await expect(
    page.getByRole('button', { name: 'Connecter le portefeuille' })
  ).toBeVisible()
  await page.screenshot(shot('01-accueil'))

  await page.getByRole('button', { name: 'Connecter le portefeuille' }).click()
  await page.getByRole('button', { name: /E2E Wallet/ }).click()
  await expect(page).toHaveURL(/\/profil/)

  // 2. Profil de risque : réponse B à chacune des 6 questions
  for (let step = 0; step < 6; step++) {
    await page.locator('h3 + div button').nth(1).click()
    await page.getByRole('button', { name: /^(Suivant|Terminer)$/ }).click()
  }
  await expect(page.getByText('Équilibré').first()).toBeVisible()
  await page.screenshot(shot('02-profil'))

  // 3. Accès à /portefeuille (protégé par requireProfile)
  await page.getByRole('button', { name: 'Accéder à mon portefeuille' }).click()
  await expect(page).toHaveURL(/\/portefeuille/)
  await expect(page.getByRole('heading', { name: 'Investir' })).toBeVisible()
  await page.screenshot(shot('03-portefeuille'))

  // Compte du wallet simulé : premier compte déverrouillé du nœud local
  const accountsRes = await fetch(FORK_RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_accounts',
      params: [],
    }),
  })
  const [account] = ((await accountsRes.json()) as { result: `0x${string}`[] })
    .result
  const decimals = await client.readContract({
    address: usdc,
    abi: erc20Abi,
    functionName: 'decimals',
  })
  const unit = 10n ** BigInt(decimals)

  // 4. Mint de mUSDC : +1000 USDC
  const usdcBeforeMint = await balanceOf(usdc, account)
  await page.getByRole('button', { name: 'Obtenir 1000 USDC (test)' }).click()
  await expect
    .poll(() => balanceOf(usdc, account))
    .toBe(usdcBeforeMint + 1000n * unit)
  // L'interface met son solde à jour après la transaction : attendre qu'elle l'ait fait
  await expect(
    page.getByRole('button', { name: "Vous avez déjà assez d'USDC" })
  ).toBeVisible()
  await page.screenshot(shot('04-mint'))

  // 5. Dépôt de 100 USDC : les USDC sortent, des parts arrivent
  const usdcBeforeDeposit = await balanceOf(usdc, account)
  const sharesBeforeDeposit = await balanceOf(vault, account)
  await page.locator('#deposit-amount').fill('100')

  // Refus dans le portefeuille : message clair, aucun fonds débité
  await page.evaluate(() => localStorage.setItem('e2e-reject-next', '1'))
  await page.getByRole('button', { name: 'Déposer', exact: true }).click()
  await expect(
    page.getByText(/Transaction refusée dans votre portefeuille/).first()
  ).toBeVisible()
  expect(await balanceOf(usdc, account)).toBe(usdcBeforeDeposit)
  await page.screenshot(shot('05-depot-refuse'))

  // Refus du dépôt après une approve minée : l'allowance reste, le message le dit
  await page.evaluate(() => localStorage.setItem('e2e-reject-next', '2'))
  await page.getByRole('button', { name: 'Déposer', exact: true }).click()
  await expect(
    page
      .getByText(/L'autorisation de dépense accordée au Vault reste active/)
      .first()
  ).toBeVisible()
  expect(await balanceOf(usdc, account)).toBe(usdcBeforeDeposit)
  await page.screenshot(shot('05-depot-refuse-apres-approve'))

  // Nouvel essai accepté
  await page.getByRole('button', { name: 'Déposer', exact: true }).click()
  await expect
    .poll(() => balanceOf(usdc, account))
    .toBe(usdcBeforeDeposit - 100n * unit)
  const sharesAfterDeposit = await balanceOf(vault, account)
  expect(sharesAfterDeposit).toBeGreaterThan(sharesBeforeDeposit)
  await page.screenshot(shot('05-depot'))

  // 6. Retrait de 60 USDC : les parts baissent, les USDC reviennent.
  // Le bouton « Max » n'est pas utilisé : il remplit un montant arrondi qui peut
  // dépasser le maximum réel et laisser le bouton « Retirer » désactivé.
  const usdcBeforeWithdraw = await balanceOf(usdc, account)
  await page.getByRole('tab', { name: 'Retirer' }).click()
  // « Max » n'est actif qu'une fois la valeur du portefeuille rafraîchie
  await expect(page.getByRole('button', { name: 'Max' })).toBeEnabled()
  await page.locator('#withdraw-amount').fill('60')
  await page.getByRole('button', { name: 'Retirer', exact: true }).click()
  await expect
    .poll(() => balanceOf(usdc, account))
    .toBeGreaterThan(usdcBeforeWithdraw)
  expect(await balanceOf(vault, account)).toBeLessThan(sharesAfterDeposit)
  await page.screenshot(shot('06-retrait'))
})
