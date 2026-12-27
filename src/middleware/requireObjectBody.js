function requireObjectBody(req, res, next) {
  const methodsWithBody = ["POST", "PUT", "PATCH"];
  const body = req.body;

  if (
    methodsWithBody.includes(req.method) &&
    (!body || typeof body !== "object" || Array.isArray(body))
  ) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }
  return next();
}

module.exports = requireObjectBody;
