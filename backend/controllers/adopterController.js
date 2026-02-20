// controllers/adopterController.js
const User = require("../models/User");

exports.updateAvatar = async (req, res) => {
  try {
    const userId = req.user.id; // from auth middleware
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

