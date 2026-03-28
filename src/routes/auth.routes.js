import express from "express";
import { getChallenge, verifyAuth } from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/challenge/:did", getChallenge);
router.post("/verify", verifyAuth);

export default router;
