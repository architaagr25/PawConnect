import mongoose from "mongoose";

const updateSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  status: String,
  message: String,
});

const reportSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageUrl: String,
  animalType: String,
  description: String,
  location: {
    lat: Number,
    lng: Number,
  },
  status: { type: String, default: "Pending" },
  assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  updates: [updateSchema],
}, { timestamps: true });

export default mongoose.model("Report", reportSchema);
