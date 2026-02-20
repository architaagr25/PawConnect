const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { updateAvatar } = require("../controllers/adopterController");

router.put("/update-avatar", auth, updateAvatar);

module.exports = router;
