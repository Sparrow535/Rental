import logger from "../utils/logger.js";

export function notFound(req, res, next) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  logger.error(err);
  const status = err.status || 500;
  const payload =
    status >= 500
      ? { message: "Server error" }
      : { message: err.message || "Request failed" };
  res.status(status).json(payload);
}
