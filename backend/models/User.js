const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar: { type: String, default: null },
    idProofUrl: { type: String, default: null },
    homePhotos: [{ type: String }], // multiple

    // new field (for dashboard access control)
    role: {
      type: String,
      enum: ["Citizen", "Volunteer", "Adopter", "Admin"],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
