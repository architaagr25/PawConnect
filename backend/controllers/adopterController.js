// backend/controllers/adopterController.js
// Updated to work with Cloudinary URLs (no more localhost BASE_URL)

const User = require("../models/User");

exports.uploadDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const uploadType = req.body.uploadType;

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    // Cloudinary storage gives us a full URL in req.file.path
    const fileUrl = req.file.path;

    const user = await User.findById(userId);

    if (uploadType === "idProof") {
      user.idProofUrl = fileUrl;
    }

    if (uploadType === "homePhotos") {
      user.homePhotos.push(fileUrl);
    }

    await user.save();

    res.json({
      success: true,
      message: `${uploadType} uploaded successfully`,
      file: fileUrl,
    });
  } catch (err) {
    console.log("Upload error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateAvatar = async (req, res) => {
  try {
    const userId = req.user.id;
    const { avatar } = req.body;

    if (!avatar) return res.status(400).json({ message: "Avatar is required" });

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar },
      { new: true },
    );

    res.json({
      success: true,
      avatar: user.avatar,
      message: "Avatar updated successfully",
    });
  } catch (err) {
    console.error("Avatar update error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteIdProof = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Optionally delete from Cloudinary here using cloudinary.uploader.destroy()
    user.idProofUrl = null;
    await user.save();

    res.json({ success: true, message: "ID proof deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.replaceIdProof = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const userId = req.user.id;
    const user = await User.findById(userId);

    // Cloudinary gives full URL in req.file.path
    const fileUrl = req.file.path;

    user.idProofUrl = fileUrl;
    await user.save();

    res.json({
      success: true,
      message: "ID Proof replaced successfully",
      file: fileUrl,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteHomePhoto = async (req, res) => {
  try {
    const userId = req.user.id;
    const { photoUrl } = req.body; // now a full Cloudinary URL

    const user = await User.findById(userId);
    user.homePhotos = user.homePhotos.filter((url) => url !== photoUrl);
    await user.save();

    res.json({
      success: true,
      message: "Home photo deleted",
      homePhotos: user.homePhotos,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.replaceHomePhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const userId = req.user.id;
    const { oldPhoto } = req.body; // old Cloudinary URL

    const user = await User.findById(userId);
    const newFileUrl = req.file.path;

    user.homePhotos = user.homePhotos.map((photo) =>
      photo === oldPhoto ? newFileUrl : photo,
    );

    await user.save();

    res.json({
      success: true,
      message: "Home photo replaced",
      homePhotos: user.homePhotos,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserDocuments = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "idProofUrl homePhotos",
    );

    // Now URLs are already full Cloudinary URLs — return as-is
    res.json({
      success: true,
      idProofUrl: user.idProofUrl || null,
      homePhotos: user.homePhotos || [],
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};
