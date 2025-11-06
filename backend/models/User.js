
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // new field (for dashboard access control)
    role: {
      type: String,
      enum: ["Citizen", "Volunteer", "Adopter"],
      default: "Citizen",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
