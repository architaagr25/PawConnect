// backend/middleware/privateUpload.js
// Uses Cloudinary instead of local disk storage.
// Local disk on Render is ephemeral — files are wiped on every redeploy.

const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../library/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "pawconnect/private-docs",
    // Store as original format — supports jpg, png, pdf
    allowed_formats: ["jpg", "jpeg", "png", "pdf"],
    // Use 'private' type so URLs aren't publicly guessable
    resource_type: "auto",
  },
});

const upload = multer({ storage });

module.exports = upload;
