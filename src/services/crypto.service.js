import crypto from "crypto";

const challenges = new Map();

export const generateChallenge = (did) => {
  const challenge = crypto.randomBytes(32).toString("hex");
  challenges.set(did, { challenge, expiresAt: Date.now() + 60000 });
  return challenge;
};

export const getValidChallenge = (did) => {
  const stored = challenges.get(did);
  if (!stored || Date.now() > stored.expiresAt) {
    challenges.delete(did);
    return null;
  }
  return stored.challenge;
};

export const clearChallenge = (did) => {
  challenges.delete(did);
};

export const getActiveChallengeCount = () => {
  return challenges.size;
};

export const verifySignature = async (challenge, signature, publicKeyHex) => {
  try {
    const { subtle } = crypto.webcrypto;

    const publicKey = await subtle.importKey(
      "raw",
      Buffer.from(publicKeyHex, "hex"),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );

    const encoder = new TextEncoder();
    return await subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      Buffer.from(signature, "hex"),
      encoder.encode(challenge)
    );
  } catch (error) {
    return false;
  }
};
