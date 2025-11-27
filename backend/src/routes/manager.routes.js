const express = require('express');
const router = express.Router();

const { authenticate, authorize } = require('../middlewares/auth.middleware');

const College = require('../models/College.model');
const User = require('../models/User.model');
const Content = require('../models/Content.model');
const Subject = require('../models/Subject.model');

// Require authentication for all manager routes
router.use(authenticate);

/* =========================================================
   📊 MANAGER DASHBOARD
   (Only College Manager & Super Admin)
========================================================= */
router.get(
  '/dashboard',
  authorize('COLLEGE_MANAGER', 'SUPER_ADMIN'),
  async (req, res) => {
    try {
      const collegeId = req.user.collegeId;

      const [students, teachers, content, subjects] = await Promise.all([
        User.countDocuments({ collegeId, roles: 'STUDENT' }),
        User.countDocuments({ collegeId, roles: 'TEACHER' }),
        Content.countDocuments({ collegeId }),
        Subject.countDocuments({ collegeId }),
      ]);

      return res.json({
        success: true,
        data: {
          students,
          teachers,
          content,
          subjects,
        },
      });
    } catch (error) {
      console.error("Manager dashboard error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch dashboard data",
      });
    }
  }
);

module.exports = router;
