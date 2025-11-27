const express = require("express");
const router = express.Router();

const {
  getColleges,
  getCollegeById,
  createCollege,
  updateCollege,
  getCollegeStats
} = require("../controllers/college.controller");

const { authenticate, authorize } = require("../middlewares/auth.middleware");

// All routes need authentication
router.use(authenticate);

// Routes
router.get("/", authorize("SUPER_ADMIN", "COLLEGE_MANAGER"), getColleges);
router.get("/:id", authorize("SUPER_ADMIN", "COLLEGE_MANAGER"), getCollegeById);
router.post("/", authorize("SUPER_ADMIN"), createCollege);
router.put("/:id", authorize("SUPER_ADMIN", "COLLEGE_MANAGER"), updateCollege);
router.get("/:id/stats", authorize("SUPER_ADMIN", "COLLEGE_MANAGER"), getCollegeStats);

module.exports = router;
