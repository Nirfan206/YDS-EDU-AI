const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

/**
 * Extract client IP safely
 */
const getClientIP = (req) => {
  return (
    req.headers["x-forwarded-for"] ||
    req.ip ||
    req.connection?.remoteAddress ||
    "unknown"
  );
};

/* ====================================================================
   🔐 AUTHENTICATE — Verify Token + Load User Safely
   ==================================================================== */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    const token = authHeader.split(" ")[1];

    // Decode token safely
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    // Load user with essential info only
    const user = await User.findById(decoded.userId)
      .select("-otp -password")
      .lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User does not exist",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked by admin",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Attach req.user
    req.user = user;
    req.requestIP = getClientIP(req);

    return next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

/* ====================================================================
   🔐 AUTHORIZE — Required Roles
   ==================================================================== */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const userRoles = req.user.roles || [];
    const hasAccess = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions for this action",
      });
    }

    return next();
  };
};

/* ====================================================================
   🏫 COLLEGE ACCESS CHECK — Data Isolation
   ==================================================================== */
const checkCollegeAccess = (req, res, next) => {
  try {
    const loggedIn = req.user;
    const requestedCollege =
      req.params.collegeId || req.body.collegeId || req.query.collegeId;

    // Super admins get full access
    if (loggedIn.roles.includes("SUPER_ADMIN")) {
      return next();
    }

    // If no collegeId provided → still allow (for general routes)
    if (!requestedCollege) {
      return next();
    }

    if (
      loggedIn.collegeId &&
      loggedIn.collegeId.toString() === requestedCollege.toString()
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: "Access denied: College mismatch",
    });
  } catch (error) {
    console.error("College access error:", error);
    return res.status(500).json({
      success: false,
      message: "Error validating college access",
    });
  }
};

/* ====================================================================
   🎭 ACTIVE ROLE SETTER — Prevent Fake Role Switching
   ==================================================================== */
const setActiveRole = (req, res, next) => {
  try {
    const requestedRole =
      req.headers["x-active-role"] || req.body.activeRole || null;

    if (!requestedRole || !req.user) {
      return next();
    }

    // Only allow roles that the user actually has
    if (req.user.roles.includes(requestedRole)) {
      req.user.activeRole = requestedRole;
    }

    return next();
  } catch (err) {
    return next();
  }
};

module.exports = {
  authenticate,
  authorize,
  checkCollegeAccess,
  setActiveRole,
};
