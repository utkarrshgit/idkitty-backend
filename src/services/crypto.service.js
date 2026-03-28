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

export const verifySignature = (challenge, signature, publicKeyHex) => {
  try {
    const verify = crypto.createVerify("SHA256");
    verify.update(challenge);
    const pubKeyBuffer = Buffer.from(publicKeyHex, "hex");
    return verify.verify(pubKeyBuffer, Buffer.from(signature, "hex"));
  } catch (error) {
    return false;
  }
};
