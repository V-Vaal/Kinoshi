// constants/index.ts
import { isAddress } from 'viem'

// 🔐 Adresses des contrats déployés localement (Hardhat)
// 💡 Généré automatiquement par le script de déploiement
// 📝 Ne pas utiliser en prod/testnet sans adaptation

// NEXT_PUBLIC_VAULT_ADDRESS remplace l'adresse déployée : le test E2E s'en sert pour
// jouer le scénario contre un Vault déployé sur son fork local. La variable est ignorée
// dans un build de production (une valeur définie par erreur ne peut pas rediriger le site)
// et doit être une adresse valide ; sinon l'adresse ci-dessous s'applique.
// Vault corrigé, déployé sur Sepolia en décembre 2026. L'ancien Vault (2025,
// 0xE1752CB99678b5f2679A2Ae23CC479447FA01c1f) est abandonné : faille de redeem.
const vaultAddressOverride =
  process.env.NODE_ENV === 'production'
    ? undefined
    : process.env.NEXT_PUBLIC_VAULT_ADDRESS
export const vaultAddress = (
  vaultAddressOverride && isAddress(vaultAddressOverride)
    ? vaultAddressOverride
    : '0xD11BE69bf4ddB386D7c7fd44f6852C485a192088'
) as `0x${string}`
// Bloc de déploiement du Vault : les journaux d'événements sont lus à partir de ce bloc
// (et non depuis le bloc 0 de la chaîne, ce qui multipliait les requêtes inutiles).
export const vaultDeploymentBlock = 12329585n

export const tokenRegistryAddress = '0x9D174cF76CAFFB271a02D92E83A259b8455E327C'

export const mockTokenAddresses = {
  mUSDC: '0x779Ac1DbfA515735584946dE0B63E7Ff5Bc7A743',
  mGOLD: '0x20bb92Cb9C356e044E64Ad3b92BFb29e61bEfBf6',
  mBTC: '0x515ae1E0d488AC39309289fa6a9d25425f3e29c7',
  mBONDS: '0xDA5e992bE6DeBaB5DD117c1D159AF9ac5d9C36Ba',
  mEQUITY: '0xEaB742DAF3cCcd542e6608893AEf5AE1BCE760a3',
}

export const mockOracleAddress = '0x3bdD022F03961DB8AfB9dD11daFc93AE2dc00a7C'
