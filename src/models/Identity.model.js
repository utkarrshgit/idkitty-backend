import mongoose from "mongoose";

const identitySchema = new mongoose.Schema({
  did: { type: String, required: true, unique: true },
  publicKey: { type: String, required: true },
  claims: {
    name: { type: String },
    email: { type: String },
  },
  txHash: { type: String, required: true },
  authCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Identity", identitySchema);
