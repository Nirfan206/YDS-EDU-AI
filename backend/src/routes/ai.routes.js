const express = require("express");
const router = express.Router();

const {
  sendChatMessage,
  getChatHistory,
  generateQuiz,
  generateNotes,
  getAIMentor,
} = require("../controllers/ai.controller");

const { authenticate, authorize } = require("../middlewares/auth.middleware");

// Import correct limiter
const { aiLimiter } = require("../middlewares/rateLimit.middleware");

// 🔒 Protect all AI routes
router.use(authenticate);

/* =========================================================
   📌 DOUBT SOLVER (RAG Chat)
========================================================= */
router.post("/chat", aiLimiter, sendChatMessage);
router.get("/chat", getChatHistory);

/* =========================================================
   📌 AI QUIZ GENERATOR
========================================================= */
router.post(
  "/quiz/generate",
  authorize("TEACHER", "COLLEGE_MANAGER", "SUPER_ADMIN"),
  aiLimiter,
  generateQuiz
);

/* =========================================================
   📌 AI NOTES GENERATOR
========================================================= */
router.post("/notes/generate", aiLimiter, generateNotes);

/* =========================================================
   📌 AI MENTOR
========================================================= */
router.get("/mentor", aiLimiter, getAIMentor);

module.exports = router;
