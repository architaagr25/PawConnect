const express = require("express");
const auth = require("../middleware/auth");
const VolunteerController = require("../controllers/volunteerController");

const router = express.Router();

// Volunteer routes
router.post("/lead/:reportId", auth, VolunteerController.leadRescue);
router.post("/support/:reportId", auth, VolunteerController.joinSupport);
router.get("/my-cases", auth, VolunteerController.getMyCases);
router.patch("/complete/:reportId", auth, VolunteerController.completeCase);

module.exports = router;