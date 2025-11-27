const express = require("express");
const router = express.Router();

const {
  sendOTPToEmail,
  verifyOTPAndLogin,
  loginWithPassword,
  switchRole,
  getCurrentUser,
  logout,
} = require("../controllers/auth.controller");

const { authLimiter } = require("../middlewares/rateLimit.middleware");

router.post("/send-otp", authLimiter, sendOTPToEmail);
router.post("/verify-otp", authLimiter, verifyOTPAndLogin);

router.post("/login-password", authLimiter, loginWithPassword);

router.post("/switch-role", switchRole);

router.get("/me", getCurrentUser);

router.post("/logout", logout);

module.exports = router;
