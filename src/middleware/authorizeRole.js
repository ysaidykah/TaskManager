const ApiError = require("../utils/ApiError");

function authorizeRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to access this resource"));
    }
    return next();
  };
}

module.exports = authorizeRole;
