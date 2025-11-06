const mongoose = require("mongoose");

const updateSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  status: String,
  message: String,
});

const reportSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageUrl: { type: String, required: true },
  animalType: { type: String, required: true },
  description: String,
  location: {
    lat: Number,
    lng: Number,
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Rescued", "Adopted"],
    default: "Pending",
  },
  assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  updates: [updateSchema],
}, { timestamps: true });

module.exports = mongoose.model("Report", reportSchema);
