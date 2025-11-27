const express = require('express');
const router = express.Router();

const {
  getSubjects,
  createSubject,
  updateSubject,
} = require('../controllers/subject.controller');

const { authenticate, authorize } = require('../middlewares/auth.middleware');

// Authenticate all subject routes
router.use(authenticate);

/* ==============================
   GET ALL SUBJECTS (College Only)
================================ */
router.get('/', getSubjects);

/* ==============================
   CREATE SUBJECT (Manager / Super Admin)
================================ */
router.post(
  '/',
  authorize('COLLEGE_MANAGER', 'SUPER_ADMIN'),
  createSubject
);

/* ==============================
   UPDATE SUBJECT (Manager / Super Admin)
================================ */
router.put(
  '/:id',
  authorize('COLLEGE_MANAGER', 'SUPER_ADMIN'),
  updateSubject
);

module.exports = router;
