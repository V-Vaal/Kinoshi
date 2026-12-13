import baseConfig from "./hardhat.config";
import type { HardhatUserConfig } from "hardhat/config";

/**
 * Configuration du nœud local utilisé par le test de bout en bout du front.
 *
 * Le nœud forke Sepolia sur son dernier bloc, depuis un RPC public sans clé,
 * et garde le chainId 11155111 pour que les adresses déployées restent valides.
 * Un fork neuf est créé à chaque lancement, jamais sur un bloc figé.
 *
 * Usage : npx hardhat node --config hardhat.fork.config.ts
 */
const forkUrl =
  process.env.FORK_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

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
