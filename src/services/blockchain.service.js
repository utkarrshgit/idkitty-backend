import { ethers } from "ethers";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const DIDRegistry = require("../../contracts/DIDRegistry.json");

let contract = null;

const getContract = () => {
  if (contract) return contract;

  const { POLYGON_RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS } = process.env;

  if (!POLYGON_RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS) {
    throw new Error(
      "Missing blockchain config: POLYGON_RPC_URL, PRIVATE_KEY, and CONTRACT_ADDRESS must be set in .env"
    );
  }

  const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  contract = new ethers.Contract(CONTRACT_ADDRESS, DIDRegistry.abi, wallet);
  return contract;
};

export const registerOnChain = async (did, publicKey) => {
  const instance = getContract();
  const tx = await instance.registerDID(did, publicKey);
  await tx.wait();
  return tx.hash;
};
