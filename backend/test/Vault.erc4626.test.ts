import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";
import { expect } from "chai";
import { deployVaultFixture } from "./fixtures";

/**
 * Défauts relevés à l'audit du 08/12/2026 :
 * - redeem() ne vérifie pas l'allowance quand l'appelant n'est pas le propriétaire des parts ;
 * - mint() hérité d'ERC4626 contourne la pause et l'allocation ;
 * - maxMint, maxWithdraw et previewRedeem ne décrivent pas le comportement réel du Vault.
 */
describe("Vault.sol – Conformité ERC-4626 et droits sur les parts", function () {
  const deposit = ethers.parseUnits("1000", 18);

  async function fixtureWithDeposit() {
    const base = await deployVaultFixture();
    const { vault, mockUSDC, user1 } = base;
    await mockUSDC.connect(user1).approve(await vault.getAddress(), deposit);
    await vault.connect(user1).deposit(deposit, user1.address);
    const shares = await vault.balanceOf(user1.address);
    return { ...base, shares };
  }

  describe("redeem() par un tiers", function () {
    it("revert si le tiers n'a aucune allowance sur les parts du propriétaire", async function () {
      const { vault, mockUSDC, user1, user2, shares } = await loadFixture(
        fixtureWithDeposit
      );

      const usdcBefore = await mockUSDC.balanceOf(user2.address);
      await expect(
        vault.connect(user2).redeem(shares, user2.address, user1.address)
      ).to.be.revertedWithCustomError(vault, "ERC20InsufficientAllowance");

      // Aucune part brûlée, aucun fonds détourné
      expect(await vault.balanceOf(user1.address)).to.equal(shares);
      expect(await mockUSDC.balanceOf(user2.address)).to.equal(usdcBefore);
    });

    it("fonctionne avec une allowance suffisante et la consomme", async function () {
      const { vault, mockUSDC, user1, user2, shares } = await loadFixture(
        fixtureWithDeposit
      );

      const part = shares / 4n;
      await vault.connect(user1).approve(user2.address, shares);

      const usdcBefore = await mockUSDC.balanceOf(user2.address);
      await vault.connect(user2).redeem(part, user2.address, user1.address);

      expect(await vault.balanceOf(user1.address)).to.equal(shares - part);
      expect(await vault.allowance(user1.address, user2.address)).to.equal(
        shares - part
      );
      expect(await mockUSDC.balanceOf(user2.address)).to.be.gt(usdcBefore);
    });

    it("revert si l'allowance est inférieure aux parts demandées", async function () {
      const { vault, user1, user2, shares } = await loadFixture(
        fixtureWithDeposit
      );

      await vault.connect(user1).approve(user2.address, shares / 2n);
      await expect(
        vault.connect(user2).redeem(shares, user2.address, user1.address)
      ).to.be.revertedWithCustomError(vault, "ERC20InsufficientAllowance");
    });

    it("ne décrémente pas une allowance infinie", async function () {
      const { vault, user1, user2, shares } = await loadFixture(
        fixtureWithDeposit
      );

      await vault.connect(user1).approve(user2.address, ethers.MaxUint256);
      await vault
        .connect(user2)
        .redeem(shares / 2n, user2.address, user1.address);

      expect(await vault.allowance(user1.address, user2.address)).to.equal(
        ethers.MaxUint256
      );
    });

    it("revert en pause sans consommer l'allowance", async function () {
      const { vault, owner, user1, user2, shares } = await loadFixture(
        fixtureWithDeposit
      );

      await vault.connect(user1).approve(user2.address, shares);
      await vault.connect(owner).pause();

      await expect(
        vault.connect(user2).redeem(shares, user2.address, user1.address)
      ).to.be.revertedWithCustomError(vault, "Pausable__Paused");
      expect(await vault.allowance(user1.address, user2.address)).to.equal(
        shares
      );
    });

    it("le propriétaire n'a pas besoin d'allowance pour ses propres parts", async function () {
      const { vault, user1, shares } = await loadFixture(fixtureWithDeposit);

      await vault
        .connect(user1)
        .redeem(shares / 2n, user1.address, user1.address);
      expect(await vault.balanceOf(user1.address)).to.equal(
        shares - shares / 2n
      );
    });
  });

  describe("mint() hérité d'ERC4626", function () {
    it("ne contourne pas la pause", async function () {
      const { vault, mockUSDC, owner, user2 } = await loadFixture(
        fixtureWithDeposit
      );

      await vault.connect(owner).pause();
      await mockUSDC.connect(user2).approve(await vault.getAddress(), deposit);

      const supplyBefore = await vault.totalSupply();
      await expect(vault.connect(user2).mint(deposit, user2.address)).to.be
        .reverted;
      expect(await vault.totalSupply()).to.equal(supplyBefore);
    });

    it("ne crée pas de parts sans passer par l'allocation", async function () {
      const { vault, mockUSDC, mockRWA1, user2 } = await loadFixture(
        fixtureWithDeposit
      );

      await mockUSDC.connect(user2).approve(await vault.getAddress(), deposit);

      const supplyBefore = await vault.totalSupply();
      const rwaBefore = await mockRWA1.balanceOf(await vault.getAddress());
      const usdcBefore = await mockUSDC.balanceOf(await vault.getAddress());
      await expect(vault.connect(user2).mint(deposit, user2.address)).to.be
        .reverted;

      // Ni parts créées, ni USDC bloqués dans le Vault hors allocation
      expect(await vault.totalSupply()).to.equal(supplyBefore);
      expect(await mockRWA1.balanceOf(await vault.getAddress())).to.equal(
        rwaBefore
      );
      expect(await mockUSDC.balanceOf(await vault.getAddress())).to.equal(
        usdcBefore
      );
    });

    it("revert avec l'erreur MintNotSupported, comme withdraw()", async function () {
      const { vault, user2 } = await loadFixture(fixtureWithDeposit);

      await expect(
        vault.connect(user2).mint(1n, user2.address)
      ).to.be.revertedWithCustomError(vault, "MintNotSupported");
    });
  });

  describe("fonctions max* et preview*", function () {
    it("maxMint() renvoie 0", async function () {
      const { vault, user1 } = await loadFixture(fixtureWithDeposit);
      expect(await vault.maxMint(user1.address)).to.equal(0n);
    });

    it("maxWithdraw() renvoie 0 : withdraw() n'est pas supporté", async function () {
      const { vault, user1 } = await loadFixture(fixtureWithDeposit);
      expect(await vault.maxWithdraw(user1.address)).to.equal(0n);
    });

    it("previewRedeem() est net des frais de sortie", async function () {
      const { vault, mockUSDC, owner, user1, shares } = await loadFixture(
        fixtureWithDeposit
      );

      await vault.connect(owner).setFees(300, 0); // 3 % de frais de sortie

      const gross = await vault.convertToAssets(shares);
      const preview = await vault.previewRedeem(shares);
      expect(preview).to.equal(gross - (gross * 300n) / 10_000n);

      // previewRedeem annonce exactement ce que redeem() verse
      const usdcBefore = await mockUSDC.balanceOf(user1.address);
      await vault.connect(user1).redeem(shares, user1.address, user1.address);
      expect((await mockUSDC.balanceOf(user1.address)) - usdcBefore).to.equal(
        preview
      );
    });

    it("previewRedeem() égale convertToAssets() sans frais de sortie", async function () {
      const { vault, shares } = await loadFixture(fixtureWithDeposit);
      expect(await vault.previewRedeem(shares)).to.equal(
        await vault.convertToAssets(shares)
      );
    });
  });
});
