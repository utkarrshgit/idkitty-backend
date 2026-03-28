import express from "express";
import cors from "cors";
import identityRoutes from "./routes/identity.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/identity", identityRoutes);

app.get("/", (req, res) => {
  res.send("IDKitty Backend is running");
});

export default app;
