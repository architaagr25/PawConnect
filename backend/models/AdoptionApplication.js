const mongoose = require("mongoose");

const adoptionApplicationSchema = new mongoose.Schema(
  {
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Report",
      required: true,
    },
    adopterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fullName:         { type: String, required: true },
    phone:            { type: String, required: true },
    address:          { type: String, required: true },
    reason:           { type: String, required: true },
    experience:       { type: String, required: true },
    spaceDescription: { type: String, required: true },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    // Adopter confirmation after volunteer approves
    adopterConfirmed: { type: Boolean, default: false },
    completedAt:      { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("AdoptionApplication", adoptionApplicationSchema);