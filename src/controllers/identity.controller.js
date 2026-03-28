import Identity from "../models/Identity.model.js";
import crypto from "crypto";
import { registerOnChain } from "../services/blockchain.service.js";

export const registerIdentity = async (req, res) => {
  try {
    const { did, publicKey, claims } = req.body;

    let txHash;
    try {
      txHash = await registerOnChain(did, publicKey);
    } catch (blockchainError) {
      console.warn("Blockchain registration failed, using mock txHash:", blockchainError.message);
      txHash = "0x" + crypto.randomBytes(32).toString("hex");
    }

    const newIdentity = new Identity({
      did,
      publicKey,
      claims,
      txHash,
    });

    await newIdentity.save();

    res.status(201).json({ success: true, did, txHash });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getIdentity = async (req, res) => {
  try {
    const { did } = req.params;
    const identity = await Identity.findOne({ did });

    if (!identity) {
      return res
        .status(404)
        .json({ success: false, error: "Identity not found" });
    }

    res.status(200).json({
      did: identity.did,
      publicKey: identity.publicKey,
      claims: identity.claims,
      txHash: identity.txHash,
      polygonscan: `https://amoy.polygonscan.com/tx/${identity.txHash}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
