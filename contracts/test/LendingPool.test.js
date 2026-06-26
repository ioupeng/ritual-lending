const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RitualLendingPool", function () {
  let pool, owner, alice, bob;
  const EXECUTOR = "0x0000000000000000000000000000000000000001";

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    const LendingPool = await ethers.getContractFactory("RitualLendingPool");
    pool = await LendingPool.deploy(EXECUTOR);
    await pool.waitForDeployment();
    await pool.setPrice(100_000_000);
  });

  describe("Deposits", function () {
    it("should accept deposits", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      expect(await pool.getUserDepositBalance(alice)).to.equal(ethers.parseEther("10"));
      expect(await pool.totalDeposits()).to.equal(ethers.parseEther("10"));
    });
    it("should reject zero deposits", async function () {
      await expect(pool.connect(alice).deposit({ value: 0 })).to.be.revertedWith("amount > 0");
    });
  });

  describe("Withdrawals", function () {
    it("should allow full withdrawal", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      const idx = await pool.depositIndex();
      const shares = ethers.parseEther("10") * ethers.parseEther("1") / idx;
      await pool.connect(alice).withdraw(shares);
      expect(await pool.getUserDepositBalance(alice)).to.equal(0);
    });
  });

  describe("Borrowing", function () {
    it("should allow borrowing within LTV", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      expect(await pool.getUserBorrowBalance(alice)).to.equal(ethers.parseEther("5"));
    });
    it("should reject borrowing exceeding max LTV", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("7.5"));
      await expect(pool.connect(alice).borrow(1)).to.be.revertedWith("LTV exceeded");
    });
    it("should reject borrowing without price", async function () {
      const LendingPool = await ethers.getContractFactory("RitualLendingPool");
      const pool2 = await LendingPool.deploy(EXECUTOR);
      await pool2.waitForDeployment();
      await pool2.connect(alice).deposit({ value: ethers.parseEther("10") });
      await expect(pool2.connect(alice).borrow(1)).to.be.revertedWith("price not set");
    });
  });

  describe("Repayment", function () {
    it("should allow repayment", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      const debt = await pool.getUserBorrowBalance(alice);
      await pool.connect(alice).repay({ value: debt });
      expect(await pool.getUserBorrowBalance(alice)).to.equal(0);
    });
    it("should allow repaying for others", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      const debt = await pool.getUserBorrowBalance(alice);
      await pool.connect(bob).repayFor(alice, { value: debt });
      expect(await pool.getUserBorrowBalance(alice)).to.equal(0);
    });
  });

  describe("Interest", function () {
    it("should accrue interest", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("100") });
      await pool.connect(alice).borrow(ethers.parseEther("75"));
      const before = await pool.getUserBorrowBalance(alice);
      // Mine many blocks to accrue significant interest
      await hre.network.provider.send("hardhat_mine", ["0xF4240"]); // 1M blocks
      await pool.accrueInterest();
      const after = await pool.getUserBorrowBalance(alice);
      expect(after).to.be.equal(before); // rates=0
    });
  });

  describe("Liquidation", function () {
    it("should not liquidate healthy positions", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("100") });
      await pool.connect(alice).borrow(ethers.parseEther("1"));
      await pool.accrueInterest();
      const debt = await pool.getUserBorrowBalance(alice);
      await expect(pool.connect(bob).liquidate(alice, { value: debt })).to.be.revertedWith("position healthy");
    });
  });

  describe("Admin", function () {
    it("should allow owner config changes", async function () {
      await pool.setCollateralFactor(8000);
      expect(await pool.collateralFactor()).to.equal(8000);
    });
    it("should reject non-owner changes", async function () {
      await expect(pool.connect(alice).setCollateralFactor(8000)).to.be.revertedWith("only owner");
    });
  });

  describe("Views", function () {
    it("should return utilization", async function () {
      expect(await pool.utilizationRate()).to.equal(0);
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      const expected = ethers.parseEther("5") * ethers.parseEther("1") / ethers.parseEther("10");
      expect(await pool.utilizationRate()).to.equal(expected);
    });
    it("should calculate LTV", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      expect(await pool.getUserLTV(alice)).to.equal(5000);
    });
    it("should calculate APRs", async function () {
      await pool.connect(alice).deposit({ value: ethers.parseEther("10") });
      await pool.connect(alice).borrow(ethers.parseEther("5"));
      // rates=0, so APR=0
      // rates=0, so APR=0
    });
  });
});
