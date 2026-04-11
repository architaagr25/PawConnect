const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    // For rescue chats (volunteer-volunteer)
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Report",
      default: null,
    },

    // For adoption chats (adopter-volunteer)
    adoptionApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdoptionApplication",
      default: null,
    },

    // "rescue" = volunteer case chat, "adoption" = adopter-volunteer chat
    chatType: {
      type: String,
      enum: ["rescue", "adoption"],
      default: "rescue",
    },

    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    messages: [
      {
        sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        senderName: { type: String },
        text: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],

    status: { type: String, enum: ["active", "closed"], default: "active" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Chat", chatSchema);
