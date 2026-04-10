// backend/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar:   { type: String, default: null },

    idProofUrl:  { type: String,  default: null },
    homePhotos:  [{ type: String }],

    role: {
      type: String,
      enum: ["Citizen", "Volunteer", "Adopter", "Admin"],
      default: null,
    },

    // ── Blocking ──────────────────────────────────────────────────
    isBlocked:   { type: Boolean, default: false },
    blockedAt:   { type: Date,    default: null  },
    blockReason: { type: String,  default: null  },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);