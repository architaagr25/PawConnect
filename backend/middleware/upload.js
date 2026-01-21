const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../library/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "pawconnect/reports",
    allowed_formats: ["jpg", "jpeg", "png"],
  },
});

const upload = multer({ storage });

module.exports = upload;
