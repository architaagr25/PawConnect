const express = require("express");
const router = express.Router();
const Chat = require("../models/ChatModel");
const Report = require("../models/ReportModel");
const AdoptionApplication = require("../models/AdoptionApplication");
const auth = require("../middleware/auth");

// ─────────────────────────────────────────────
//  RESCUE CHAT  (volunteer ↔ volunteer)
// ─────────────────────────────────────────────

// GET chat for a rescue report
router.get("/case/:reportId", auth, async (req, res) => {
  try {
    let chat = await Chat.findOne({
      report: req.params.reportId,
      chatType: "rescue",
    })
      .populate("messages.sender", "name")
      .populate("participants", "name");

    if (!chat) {
      const reportExists = await Report.findById(req.params.reportId);
      if (!reportExists)
        return res.status(404).json({ message: "Report not found" });

      chat = new Chat({
        report: req.params.reportId,
        chatType: "rescue",
        participants: [req.user.id],
        messages: [],
      });
      await chat.save();
    }

    if (!chat.participants.some((p) => p._id.toString() === req.user.id)) {
      chat.participants.push(req.user.id);
      await chat.save();
      chat = await Chat.findById(chat._id).populate("participants", "name");
    }

    res.json({
      chatId: chat._id,
      messages: chat.messages.map((m) => ({
        ...m.toObject(),
        senderName: m.sender?.name || m.senderName,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST a message to rescue chat
router.post("/case/:reportId/message", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text)
      return res.status(400).json({ message: "Message text required" });

    let chat = await Chat.findOne({
      report: req.params.reportId,
      chatType: "rescue",
    });
    if (!chat) {
      const reportExists = await Report.findById(req.params.reportId);
      if (!reportExists)
        return res.status(404).json({ message: "Report not found" });

      chat = new Chat({
        report: req.params.reportId,
        chatType: "rescue",
        participants: [req.user.id],
        messages: [],
      });
    }

    const message = {
      sender: req.user.id,
      senderName: req.user.name,
      text,
      timestamp: new Date(),
    };
    chat.messages.push(message);
    await chat.save();

    if (req.io) req.io.to(chat._id.toString()).emit("receiveMessage", message);

    res.json({ success: true, message });
  } catch (err) {
    console.error("Chat POST error:", err);
    res.status(500).json({ message: err.message });
  }
});

// ─────────────────────────────────────────────
//  ADOPTION CHAT  (adopter ↔ volunteer)
// ─────────────────────────────────────────────

// GET or create adoption chat for a specific application
router.get("/adoption/:applicationId", auth, async (req, res) => {
  try {
    let chat = await Chat.findOne({
      adoptionApplication: req.params.applicationId,
      chatType: "adoption",
    })
      .populate("messages.sender", "name")
      .populate("participants", "name");

    if (!chat) {
      // Verify the application exists and the requester is the adopter or the lead volunteer
      const app = await AdoptionApplication.findById(
        req.params.applicationId,
      ).populate({
        path: "reportId",
        select: "leadVolunteer",
      });

      if (!app)
        return res.status(404).json({ message: "Application not found" });

      const adopterId = app.adopterId.toString();
      const leadVolunteerId = app.reportId?.leadVolunteer?.toString();
      const requesterId = req.user.id;

      if (requesterId !== adopterId && requesterId !== leadVolunteerId) {
        return res
          .status(403)
          .json({ message: "Not authorized to access this chat" });
      }

      // Create participants list (both adopter + lead volunteer if both exist)
      const participants = [adopterId];
      if (leadVolunteerId && leadVolunteerId !== adopterId) {
        participants.push(leadVolunteerId);
      }

      chat = new Chat({
        adoptionApplication: req.params.applicationId,
        chatType: "adoption",
        participants,
        messages: [],
      });
      await chat.save();
    } else {
      // Add requester to participants if not already there
      if (!chat.participants.some((p) => p._id.toString() === req.user.id)) {
        chat.participants.push(req.user.id);
        await chat.save();
        chat = await Chat.findById(chat._id)
          .populate("messages.sender", "name")
          .populate("participants", "name");
      }
    }

    res.json({
      chatId: chat._id,
      messages: chat.messages.map((m) => ({
        ...m.toObject(),
        senderName: m.sender?.name || m.senderName,
      })),
      participants: chat.participants,
    });
  } catch (err) {
    console.error("Adoption chat GET error:", err);
    res.status(500).json({ message: err.message });
  }
});

// POST a message to adoption chat
router.post("/adoption/:applicationId/message", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text)
      return res.status(400).json({ message: "Message text required" });

    let chat = await Chat.findOne({
      adoptionApplication: req.params.applicationId,
      chatType: "adoption",
    });

    if (!chat)
      return res
        .status(404)
        .json({ message: "Chat not found. Open chat first." });

    const message = {
      sender: req.user.id,
      senderName: req.user.name,
      text,
      timestamp: new Date(),
    };
    chat.messages.push(message);
    await chat.save();

    if (req.io)
      req.io.to(chat._id.toString()).emit("receiveAdoptionMessage", message);

    res.json({ success: true, message });
  } catch (err) {
    console.error("Adoption chat POST error:", err);
    res.status(500).json({ message: err.message });
  }
});

// GET all adoption chats for the logged-in volunteer
// (so volunteers can see which adopters messaged them)
router.get("/my-adoption-chats", auth, async (req, res) => {
  try {
    const chats = await Chat.find({
      chatType: "adoption",
      participants: req.user.id,
    })
      .populate("adoptionApplication")
      .populate("participants", "name email avatar")
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (err) {
    console.error("my-adoption-chats error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
