function errorHandler(error, _req, res, _next) {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must contain valid JSON" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "A record with that value already exists" });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: error.message });
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : Number.isInteger(error.status) && error.status < 500
      ? error.status
      : 500;
  const message =
    statusCode >= 500 ? "An unexpected server error occurred" : error.message;
  if (statusCode >= 500) console.error(error);
  return res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
