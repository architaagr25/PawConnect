// controllers/adopterController.js
const User = require("../models/User");
const path = require("path");

const BASE_URL = "http://localhost:5000/uploads/private/";

exports.uploadDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const uploadType = req.body.uploadType;

    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    const fileName = req.file.filename; // ⭐ ONLY filename

    const user = await User.findById(userId);

    if (uploadType === "idProof") {
      user.idProofUrl = fileName; // ⭐ Save only filename
    }

    if (uploadType === "homePhotos") {
      user.homePhotos.push(fileName);
    }

    await user.save();

    res.json({
      success: true,
      message: `${uploadType} uploaded successfully`,
      file: BASE_URL + fileName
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

    if (!avatar)
      return res.status(400).json({ message: "Avatar is required" });

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar },
      { new: true }
    );

    res.json({
      success: true,
      avatar: user.avatar,
      message: "Avatar updated successfully"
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
    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    const userId = req.user.id;
    const user = await User.findById(userId);

    const fileName = req.file.filename;

    user.idProofUrl = fileName;
    await user.save();

    res.json({
      success: true,
      message: "ID Proof replaced successfully",
      file: BASE_URL + fileName
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteHomePhoto = async (req, res) => {
  try {
    const userId = req.user.id;
    const { photoUrl } = req.body; // this will be filename

    const user = await User.findById(userId);

    user.homePhotos = user.homePhotos.filter(url => url !== photoUrl);

    await user.save();

    res.json({
      success: true,
      message: "Home photo deleted",
      homePhotos: user.homePhotos.map(file => BASE_URL + file)
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.replaceHomePhoto = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    const userId = req.user.id;
    const { oldPhoto } = req.body;

    const user = await User.findById(userId);

    const newFile = req.file.filename;

    user.homePhotos = user.homePhotos.map(photo =>
      photo === oldPhoto ? newFile : photo
    );

    await user.save();

    res.json({
      success: true,
      message: "Home photo replaced",
      homePhotos: user.homePhotos.map(file => BASE_URL + file)
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserDocuments = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "idProofUrl homePhotos"
    );

    res.json({
      success: true,
      idProofUrl: user.idProofUrl ? BASE_URL + user.idProofUrl : null,

      homePhotos: user.homePhotos.map(
        (file) => BASE_URL + file
      )
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};