const express = require("express");
const auth = require("../middleware/auth");
const { leadRescue } = require("../controllers/volunteerController");

const router = express.Router();

router.post("/lead/:reportId", auth, leadRescue);

module.exports = router;
