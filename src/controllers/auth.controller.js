import jwt from "jsonwebtoken";
import Identity from "../models/Identity.model.js";
import {
  generateChallenge,
  getValidChallenge,
  clearChallenge,
  verifySignature,
} from "../services/crypto.service.js";

export const getChallenge = (req, res) => {
  try {
    const { did } = req.params;
    const challenge = generateChallenge(did);

    res.status(200).json({
      challenge,
      expiresIn: 60,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const verifyAuth = async (req, res) => {
  try {
    const { did, signature } = req.body;

    const challenge = getValidChallenge(did);
    if (!challenge) {
      return res
        .status(400)
        .json({ success: false, error: "Challenge expired or not found" });
    }

    const identity = await Identity.findOne({ did });
    if (!identity) {
      return res
        .status(404)
        .json({ success: false, error: "Identity not found" });
    }

    const isValid = await verifySignature(challenge, signature, identity.publicKey);

    if (!isValid) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid signature" });
    }

    clearChallenge(did);

    identity.authCount += 1;
    await identity.save();

    const token = jwt.sign(
      { did: identity.did, claims: identity.claims },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({ success: true, token });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
