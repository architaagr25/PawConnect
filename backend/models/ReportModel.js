const mongoose = require("mongoose");

const updateSchema = new mongoose.Schema(
  {
    status: String,
    message: String,
  },
  { timestamps: true }
);

const reportSchema = new mongoose.Schema(
  {
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: String,
    animalType: String,
    description: String,
    location: {
      lat: Number,
      lng: Number,
      address: String,
    },
    leadVolunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
     default: null,
    },

    supportVolunteers: [
    {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    }
  ],

    status: {
      type: String,
      enum: ["Pending", "Assigned", "Rescued"],
      default: "Pending",
    },
    updates: [updateSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);
