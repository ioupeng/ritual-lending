const hre = require("hardhat");

async function main() {
  const executor = process.env.EXECUTOR_ADDRESS;
  if (!executor) throw new Error("EXECUTOR_ADDRESS not set");

  console.log("Deploying RitualLendingPool...");
  console.log("Executor:", executor);
  console.log("Deployer:", (await hre.ethers.getSigners())[0].address);

  const LendingPool = await hre.ethers.getContractFactory("RitualLendingPool");
  const pool = await LendingPool.deploy(executor);
  await pool.waitForDeployment();

  const address = await pool.getAddress();
  console.log("\n✅ RitualLendingPool deployed at:", address);
  console.log("Explorer: https://explorer.ritualfoundation.org/address/" + address);

  console.log("\n📋 Next steps:");
  console.log(`1. npx hardhat console --network ritual`);
  console.log(`2. const pool = await ethers.getContractAt("RitualLendingPool", "${address}");`);
  console.log(`3. await pool.depositFees(100000, { value: ethers.parseEther("0.05") });`);
  console.log(`4. await pool.setPrice(100000000); // $1 per RITUAL`);
}

main().catch(console.error);
