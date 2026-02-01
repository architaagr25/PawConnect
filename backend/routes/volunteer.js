const express = require("express");
const auth = require("../middleware/auth");
const { leadRescue, joinSupport } = require("../controllers/volunteerController");

const router = express.Router();

router.post("/lead/:reportId", auth, leadRescue);
router.post("/support/:reportId", auth, joinSupport);

module.exports = router;
