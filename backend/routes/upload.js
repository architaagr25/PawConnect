const express = require("express");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

/**
 * POST /api/upload
 * Upload image to Cloudinary
 */
router.post("/", auth, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image uploaded" });
  }

  res.status(200).json({
    imageUrl: req.file.path, // Cloudinary URL
  });
});

module.exports = router;
