function getJwtSecret() {
  const secret = process.env.SECRET_KEY;
  if (!secret) {
    throw new Error("SECRET_KEY must be configured");
  }
  return secret;
}

module.exports = { getJwtSecret };
