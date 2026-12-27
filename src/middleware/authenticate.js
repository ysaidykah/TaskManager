const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { getJwtSecret } = require("../config/auth");

async function authenticate(req, _res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;

  if (!token) return next(new ApiError(401, "Authentication is required"));

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (typeof payload.sub !== "string" || !mongoose.isValidObjectId(payload.sub)) {
      return next(new ApiError(401, "Invalid or expired session"));
    }
    // Load the current account so deactivation or role changes take effect immediately.
    const user = await User.findById(payload.sub);
    if (!user || user.status !== "active") {
      return next(new ApiError(401, "Your session is no longer valid"));
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid or expired session"));
    }
    return next(error);
  }
}

module.exports = authenticate;
