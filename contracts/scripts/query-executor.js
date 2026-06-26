// 查询 TEE 执行器地址
const { ethers } = require("hardhat");

async function main() {
  const registry = "0x9644e8562cE0Fe12b4deeC4163c064A8862Bf47F";
  const abi = [{
    inputs: [
      { name: "capability", type: "uint8" },
      { name: "checkValidity", type: "bool" }
    ],
    name: "getServicesByCapability",
    outputs: [{ type: "tuple[]", components: [
      { name: "node", type: "tuple", components: [
        { name: "paymentAddress", type: "address" },
        { name: "teeAddress", type: "address" },
        { name: "teeType", type: "uint8" },
        { name: "publicKey", type: "bytes" },
        { name: "endpoint", type: "string" },
        { name: "certPubKeyHash", type: "bytes32" },
        { name: "capability", type: "uint8" }
      ]},
      { name: "isValid", type: "bool" },
      { name: "workloadId", type: "bytes32" }
    ]}],
    stateMutability: "view",
    type: "function"
  }];

  const contract = new ethers.Contract(registry, abi, ethers.provider);
  const services = await contract.getServicesByCapability(0, true);
  console.log("HTTP Executors:");
  for (const s of services) {
    console.log("  teeAddress:", s.node.teeAddress);
    console.log("  publicKey:", s.node.publicKey);
    console.log("  isValid:", s.isValid);
    console.log();
  }
}

main().catch(console.error);
