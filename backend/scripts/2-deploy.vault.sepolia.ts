import { ethers, network } from "hardhat";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

/**
 * Déploie le Vault corrigé sur Sepolia et le configure comme l'ancien Vault.
 *
 * Le script ne déploie que le Vault : l'asset (mUSDC), le registre et l'oracle
 * existants, ainsi que le label, les allocations, les frais et le destinataire des
 * frais, sont lus on-chain sur l'ancien Vault (abandonné à cause de la faille de
 * redeem, voir docs/aidd/). Il n'affiche aucun secret et n'importe rien du front.
 *
 * Usage, depuis backend/ (la clé est passée par variable d'environnement, jamais écrite) :
 *   PRIVATE_KEY=... RPC_URL_SEPOLIA=... npx hardhat run scripts/2-deploy.vault.sepolia.ts --network sepolia
 *
 * Reprise après un échec en cours de route : EXISTING_VAULT_ADDRESS=<adresse du Vault
 * déjà déployé> ne rejoue que la configuration manquante, sans second déploiement.
 *
 * Répétition sur un fork local de Sepolia (le compte du trésor est usurpé) :
 *   npx hardhat run scripts/2-deploy.vault.sepolia.ts --config hardhat.fork.config.ts
 */

// Ancien Vault, déployé en 2025 : faille de redeem, jamais utilisé en production
const OLD_VAULT = "0xE1752CB99678b5f2679A2Ae23CC479447FA01c1f";

// Trésor du nouveau Vault, et compte qui doit signer le déploiement (administrateur du Vault)
const TREASURY = "0x24911A219dD7800432eFd7CA879d588f7412cb49";

const OLD_VAULT_ABI = [
  "function asset() view returns (address)",
  "function registry() view returns (address)",
  "function oracle() view returns (address)",
  "function strategyLabel() view returns (string)",
  "function exitFeeBps() view returns (uint256)",
  "function managementFeeBps() view returns (uint256)",
  "function feeReceiver() view returns (address)",
  "function getAllocations() view returns (tuple(address token, uint256 weight, bool active)[])",
];

type Allocation = { token: string; weight: bigint; active: boolean };

function sameAllocations(a: readonly Allocation[], b: readonly Allocation[]) {
  return (
    a.length === b.length &&
    a.every(
      (x, i) =>
        x.token.toLowerCase() === b[i].token.toLowerCase() &&
        x.weight === b[i].weight &&
        x.active === b[i].active
    )
  );
}

// Sur un nœud local, la base fee varie d'un bloc à l'autre et le calcul automatique
// des frais peut tomber trop bas (« maxFeePerGas is too low for the next block ») :
// on fixe un plafond généreux. Sur Sepolia, les frais restent calculés automatiquement.
const isLocal = network.name === "hardhat" || network.name === "localhost";
const feeOverrides = isLocal
  ? {
      maxFeePerGas: ethers.parseUnits("20", "gwei"),
      maxPriorityFeePerGas: ethers.parseUnits("1", "gwei"),
    }
  : {};

async function getDeployer() {
  // Sur un fork local (hardhat ou nœud localhost), on se fait passer pour le trésor :
  // aucune clé n'est nécessaire
  if (isLocal) {
    await network.provider.request({
      method: "hardhat_impersonateAccount",
      params: [TREASURY],
    });
    await network.provider.request({
      method: "hardhat_setBalance",
      params: [TREASURY, "0x56BC75E2D63100000"], // 100 ETH de test
    });
    return ethers.getSigner(TREASURY);
  }
  const [signer] = await ethers.getSigners();
  if (!signer) {
    throw new Error("Aucun compte signataire : PRIVATE_KEY n'est pas défini.");
  }
  return signer;
}

async function main() {
  const deployer = await getDeployer();
  if (deployer.address.toLowerCase() !== TREASURY.toLowerCase()) {
    throw new Error(
      `Le signataire ${deployer.address} n'est pas le compte attendu ${TREASURY}.`
    );
  }
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("🚀 Déploiement du Vault avec le compte:", deployer.address);
  console.log("   Solde:", ethers.formatEther(balance), "ETH");

  // 1. Lecture de la configuration de l'ancien Vault, on-chain
  const old = new ethers.Contract(OLD_VAULT, OLD_VAULT_ABI, ethers.provider);
  const [asset, registry, oracle, label, exitFee, mgmtFee, feeReceiver] =
    await Promise.all([
      old.asset(),
      old.registry(),
      old.oracle(),
      old.strategyLabel(),
      old.exitFeeBps(),
      old.managementFeeBps(),
      old.feeReceiver(),
    ]);
  const oldAllocations: Allocation[] = (await old.getAllocations()).map(
    (a: Allocation) => ({ token: a.token, weight: a.weight, active: a.active })
  );
  console.log("📖 Ancien Vault lu on-chain:", OLD_VAULT);
  console.log("   asset:", asset, "| registry:", registry, "| oracle:", oracle);
  console.log(
    `   label: "${label}" | frais de sortie: ${exitFee} bps | frais de gestion: ${mgmtFee} bps`
  );
  console.log("   allocations:", oldAllocations.length);

  // 2. Déploiement, ou reprise sur un Vault déjà déployé
  let vault;
  const existing = process.env.EXISTING_VAULT_ADDRESS;
  if (existing) {
    vault = await ethers.getContractAt("Vault", existing, deployer);
    console.log("♻️  Reprise de la configuration du Vault:", existing);
  } else {
    const Vault = await ethers.getContractFactory("Vault", deployer);
    vault = await Vault.deploy(
      asset,
      label,
      TREASURY,
      registry,
      oracle,
      feeOverrides
    );
    await vault.waitForDeployment();
    console.log("✅ Vault déployé à:", await vault.getAddress());
  }
  const vaultAddress = await vault.getAddress();

  // 3. Configuration, uniquement ce qui manque
  const current: Allocation[] = (await vault.getAllocations()).map(
    (a: Allocation) => ({ token: a.token, weight: a.weight, active: a.active })
  );
  if (!sameAllocations(current, oldAllocations)) {
    await (await vault.setAllocations(oldAllocations, feeOverrides)).wait();
    console.log("✅ Allocations configurées");
  }

  if (
    (await vault.exitFeeBps()) !== exitFee ||
    (await vault.managementFeeBps()) !== mgmtFee
  ) {
    await (await vault.setFees(exitFee, mgmtFee, feeOverrides)).wait();
    console.log("✅ Frais configurés");
  }

  if ((await vault.feeReceiver()).toLowerCase() !== feeReceiver.toLowerCase()) {
    await (await vault.setFeeReceiver(feeReceiver, feeOverrides)).wait();
    console.log("✅ Destinataire des frais configuré");
  }

  // 4. Adresses écrites dans un fichier hors git (backend/deployments/ est ignoré)
  const dir = join(__dirname, "../deployments");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "vault.sepolia.json");
  writeFileSync(
    file,
    JSON.stringify(
      {
        vault: vaultAddress,
        treasury: TREASURY,
        asset,
        registry,
        oracle,
        oldVault: OLD_VAULT,
        deployedBy: deployer.address,
      },
      null,
      2
    ) + "\n",
    "utf-8"
  );
  console.log(
    "📝 Adresses écrites dans backend/deployments/vault.sepolia.json"
  );
  console.log("\n🎯 Adresse du Vault:", vaultAddress);
}

main().catch((error) => {
  console.error("❌ Erreur lors du déploiement du Vault:", error);
  process.exitCode = 1;
});
