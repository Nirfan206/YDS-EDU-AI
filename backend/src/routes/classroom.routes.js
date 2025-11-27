const express = require("express");
const router = express.Router();

const {
  getActiveStudents,
  getStudentProgress,
  getAIRecommendations,
  createAssignment,
  getAssignments,
} = require("../controllers/classroom.controller");

const { authenticate, authorize } = require("../middlewares/auth.middleware");

/* =========================================================
   🔐 PROTECTED ROUTES  
   All endpoints require authentication
========================================================= */
router.use(authenticate);

/* =========================================================
   📊 CLASSROOM ANALYTICS (Teacher / Manager / Admin only)
========================================================= */

// List of active students (last 24 hrs)
router.get(
  "/active-students",
  authorize("TEACHER", "COLLEGE_MANAGER", "SUPER_ADMIN"),
  getActiveStudents
);

// Student course-wise performance progress
router.get(
  "/student-progress",
  authorize("TEACHER", "COLLEGE_MANAGER", "SUPER_ADMIN"),
  getStudentProgress
);

// AI-generated personalized learning recommendations
router.get(
  "/ai-recommendations",
  authorize("TEACHER", "COLLEGE_MANAGER", "SUPER_ADMIN"),
  getAIRecommendations
);

/* =========================================================
   📚 ASSIGNMENTS  
   - Students can view their assigned assignments  
   - Teachers/Managers/Admin can create assignments
========================================================= */

// Get assignments (role logic handled in controller)
router.get("/assignments", getAssignments);

// Create assignment (restricted)
router.post(
  "/assignments",
  authorize("TEACHER", "COLLEGE_MANAGER", "SUPER_ADMIN"),
  createAssignment
);

module.exports = router;
