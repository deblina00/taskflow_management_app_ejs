const jwt = require("jsonwebtoken");
const StatusCode = require("../helper/httpStatusCode");

const verifyAccessToken = (req, res, next) => {
  const token =
    req.cookies?.accessToken || req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.redirect("/login");
  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    // payload should include email and role
    req.user = payload;
    next();
  } catch (err) {
    // token expired or invalid
    return res.redirect("/login");
  }
};

const requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.redirect("/login");
  if (req.user.role !== role)
    return res.status(StatusCode.Forbidden).send("Forbidden");
  next();
};

module.exports = { verifyAccessToken, requireRole };
