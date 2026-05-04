import express from "express";
import helmet from "helmet";
import { requestId } from "./middleware/requestId.js";
import { errorHandler } from "./middleware/errors.js";

const app = express();

// Set security HTTP headers
app.use(helmet());

// Parse incoming JSON payloads
app.use(express.json());

// Attach a unique ID to every request
app.use(requestId);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// TODO: Routes (tenant.routes.js, sdk.routes.js) will be mounted here in future steps

// 404 Handler for unmatched routes
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  error.code = "NOT_FOUND";
  next(error);
});

// Global Error Handler (must be the very last middleware registered)
app.use(errorHandler);

export default app;