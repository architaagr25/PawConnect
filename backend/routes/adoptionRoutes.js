const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  submitApplication,
  checkApplication,
  updateApplication,
  getMyApplications,
} = require("../controllers/adoptionController");
router.get("/my", auth, getMyApplications);

router.post("/apply/:reportId", auth, submitApplication);
router.get("/check/:reportId", auth, checkApplication);
router.put("/update/:reportId", auth, updateApplication);
module.exports = router;
