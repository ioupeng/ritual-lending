import { defineChain } from "viem";

export const ritualChain = defineChain({
  id: 1979,
  name: "Ritual",
  nativeCurrency: { name: "RITUAL", symbol: "RITUAL", decimals: 18 },
  rpcUrls: {
    default: {
      http: ["https://rpc.ritualfoundation.org"],
    },
  },
  blockExplorers: {
    default: {
      name: "Ritual Explorer",
      url: "https://explorer.ritualfoundation.org",
    },
  },
});

export const POOL_ADDRESS = "0x52FeA7D0CCE09DCE9A67C12246aFc7F0c453942c";

export const POOL_ABI = [
  // Reads
  { inputs: [{ name: "user", type: "address" }], name: "getUserPoints", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "user", type: "address" }], name: "getUserDepositBalance", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "user", type: "address" }], name: "getUserBorrowBalance", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "user", type: "address" }], name: "getUserLTV", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "totalDeposits", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "totalBorrows", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "utilizationRate", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getBorrowAPR", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "getDepositAPR", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "price", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "collateralFactor", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "availableLiquidity", outputs: [{ type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "user", type: "address" }], name: "isHealthy", outputs: [{ type: "bool" }], stateMutability: "view", type: "function" },
  // Writes
  { inputs: [], name: "deposit", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "shareAmount", type: "uint256" }], name: "withdraw", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "amount", type: "uint256" }], name: "borrow", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [], name: "repay", outputs: [], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "user", type: "address" }], name: "repayFor", outputs: [], stateMutability: "payable", type: "function" },
] as const;
