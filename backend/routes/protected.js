const auth = require("../middleware/auth");
const express = require("express");
const router = express.Router();

// Protected route example
router.get("/dashboard", auth, (req, res) => {
  res.json({ message: `Welcome user ${req.user.id} to your dashboard!` });
});

module.exports = router;
