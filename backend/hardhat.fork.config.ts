import baseConfig from "./hardhat.config";
import type { HardhatUserConfig } from "hardhat/config";

/**
 * Configuration du nœud local utilisé par le test de bout en bout du front.
 *
 * Le nœud forke Sepolia environ 128 blocs (25 minutes) avant son dernier bloc, depuis un RPC public sans clé,
 * et garde le chainId 11155111 pour que les adresses déployées restent valides.
 * Un fork neuf est créé à chaque lancement, jamais sur un bloc figé.
 *
 * Le RPC par défaut sert l'état historique. Le RPC public de publicnode, lui,
 * n'est pas un nœud d'archive : il répond « historical state ... is not
 * available » quelques secondes après le démarrage du fork. FORK_RPC_URL permet
 * d'en choisir un autre.
 *
 * Usage : npx hardhat node --config hardhat.fork.config.ts
 */
const forkUrl =
  process.env.FORK_RPC_URL || "https://sepolia.gateway.tenderly.co";

const config: HardhatUserConfig = {
  ...baseConfig,
  networks: {
    ...baseConfig.networks,
    hardhat: {
      chainId: 11155111,
      forking: { url: forkUrl },
    },
  },
};

export default config;
