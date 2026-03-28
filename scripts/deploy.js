/**
 * Deploy DIDRegistry.sol to Polygon Amoy testnet.
 *
 * Usage:
 *   1. Set POLYGON_RPC_URL and PRIVATE_KEY in .env
 *   2. node scripts/deploy.js
 *
 * After deployment, copy the printed CONTRACT_ADDRESS into .env.
 */

import dotenv from "dotenv";
import { ethers } from "ethers";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));

const { POLYGON_RPC_URL, PRIVATE_KEY } = process.env;

if (!POLYGON_RPC_URL || !PRIVATE_KEY) {
  console.error("ERROR: POLYGON_RPC_URL and PRIVATE_KEY must be set in .env");
  process.exit(1);
}

// Bytecode compiled from DIDRegistry.sol via Remix or solc.
// Replace this placeholder with the actual bytecode after compiling in Remix.
const BYTECODE = process.env.CONTRACT_BYTECODE || "";

if (!BYTECODE) {
  console.error(
    "ERROR: CONTRACT_BYTECODE not set.\n" +
    "Compile DIDRegistry.sol in Remix IDE, copy the Bytecode from the\n" +
    'Compilation Details panel, and set CONTRACT_BYTECODE="0x..." in .env'
  );
  process.exit(1);
}

const abiPath = join(__dirname, "../contracts/DIDRegistry.json");
const { abi } = JSON.parse(readFileSync(abiPath, "utf8"));

const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

async function deploy() {
  console.log(`Deploying from wallet: ${wallet.address}`);

  const balance = await provider.getBalance(wallet.address);
  console.log(`Wallet balance: ${ethers.formatEther(balance)} MATIC`);

  if (balance === 0n) {
    console.error("ERROR: Wallet has no MATIC. Get test MATIC from https://faucet.polygon.technology");
    process.exit(1);
  }

  const factory = new ethers.ContractFactory(abi, BYTECODE, wallet);
  const contract = await factory.deploy();

  console.log(`Deployment tx: ${contract.deploymentTransaction().hash}`);
  console.log("Waiting for confirmation...");

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("\n✓ DIDRegistry deployed successfully");
  console.log(`CONTRACT_ADDRESS=${address}`);
  console.log(`Polygonscan: https://amoy.polygonscan.com/address/${address}`);
  console.log("\nAdd CONTRACT_ADDRESS to your .env file.");
}

deploy().catch((err) => {
  console.error("Deployment failed:", err.message);
  process.exit(1);
});
