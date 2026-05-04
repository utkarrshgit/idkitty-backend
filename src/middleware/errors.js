export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  const response = {
    error: err.message || "Internal Server Error",
    code: err.code || "INTERNAL_ERROR",
  };

  // Prevent stack trace leakage in production
  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
