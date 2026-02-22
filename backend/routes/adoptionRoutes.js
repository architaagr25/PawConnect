const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  submitApplication,
  checkApplication,
  updateApplication,
} = require("../controllers/adoptionController");

router.post("/apply/:reportId", auth, submitApplication);
router.get("/check/:reportId", auth, checkApplication);
router.put("/update/:reportId", auth, updateApplication);

module.exports = router;
