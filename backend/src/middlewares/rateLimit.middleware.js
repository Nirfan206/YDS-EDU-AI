const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 5,
  message: "Too many attempts",
});

const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 20,
  message: "AI rate limit exceeded",
});

const analyticsLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 30,
  message: "Analytics rate limiting active",
});

module.exports = {
  authLimiter,
  aiLimiter,
  analyticsLimiter,
};
