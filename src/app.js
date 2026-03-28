import express from "express";
import cors from "cors";
import identityRoutes from "./routes/identity.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

app.use("/api/identity", identityRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("IDKitty Backend is running");
});

export default app;
