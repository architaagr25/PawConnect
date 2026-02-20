// routes/adopterRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../middleware/privateUpload");

const {
  updateAvatar,
  uploadDocuments,
  deleteIdProof,
  replaceIdProof,
  deleteHomePhoto,
  replaceHomePhoto,
  getUserDocuments
} = require("../controllers/adopterController");

router.put("/update-avatar", auth, updateAvatar);

router.post("/upload-documents", auth, upload.single("file"), uploadDocuments);

router.get("/documents", auth, getUserDocuments);

router.delete("/delete-idproof", auth, deleteIdProof);

router.put("/replace-idproof", auth, upload.single("file"), replaceIdProof);

router.delete("/delete-homephoto", auth, deleteHomePhoto);

router.put("/replace-homephoto", auth, upload.single("file"), replaceHomePhoto);

module.exports = router;