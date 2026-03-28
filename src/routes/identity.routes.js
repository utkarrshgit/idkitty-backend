import express from "express";
import {
  registerIdentity,
  getIdentity,
} from "../controllers/identity.controller.js";

const router = express.Router();

router.post("/register", registerIdentity);
router.get("/:did", getIdentity);

export default router;
