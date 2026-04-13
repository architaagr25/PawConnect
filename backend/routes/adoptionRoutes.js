const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  submitApplication,
  checkApplication,
  updateApplication,
  getMyApplications,
  getApplicationsForReport,
  approveApplication,
  rejectApplication,
  adopterConfirm,
} = require("../controllers/adoptionController");

router.get("/my", auth, getMyApplications);
router.post("/apply/:reportId", auth, submitApplication);
router.get("/check/:reportId", auth, checkApplication);
router.put("/update/:reportId", auth, updateApplication);
router.get("/for-report/:reportId", auth, getApplicationsForReport);

// Volunteer actions
router.patch("/:id/approve", auth, approveApplication);
router.patch("/:id/reject",  auth, rejectApplication);

// Adopter confirmation
router.patch("/:id/adopter-confirm", auth, adopterConfirm);

module.exports = router;