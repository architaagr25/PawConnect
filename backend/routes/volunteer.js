const express = require("express");
const auth = require("../middleware/auth");
const {
  leadRescue,
  joinSupport,
  getMyCases,
} = require("../controllers/volunteerController");

const router = express.Router();

router.post("/lead/:reportId", auth, leadRescue);
router.post("/support/:reportId", auth, joinSupport);
router.get("/my-cases", auth, getMyCases);

module.exports = router;
