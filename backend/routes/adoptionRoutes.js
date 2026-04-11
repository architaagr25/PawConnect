const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  submitApplication,
  checkApplication,
  updateApplication,
  getMyApplications,
  getApplicationsForReport,
  volunteerConfirm,
  adopterConfirm,
} = require("../controllers/adoptionController");

router.get("/my", auth, getMyApplications);
router.post("/apply/:reportId", auth, submitApplication);
router.get("/check/:reportId", auth, checkApplication);
router.put("/update/:reportId", auth, updateApplication);
router.get("/for-report/:reportId", auth, getApplicationsForReport);

// Dual confirmation
router.patch("/:id/volunteer-confirm", auth, volunteerConfirm);
router.patch("/:id/adopter-confirm", auth, adopterConfirm);

module.exports = router;
