const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  submitApplication,
  checkApplication,
  updateApplication,
  getMyApplications,
  getApplicationsForReport, // ← NEW
} = require("../controllers/adoptionController");

// Adopter routes
router.get("/my", auth, getMyApplications);
router.post("/apply/:reportId", auth, submitApplication);
router.get("/check/:reportId", auth, checkApplication);
router.put("/update/:reportId", auth, updateApplication);

// Volunteer route — get all applicants for a specific report
router.get("/for-report/:reportId", auth, getApplicationsForReport); // ← NEW

module.exports = router;
