const express = require("express");
const router = express.Router();
const Chat = require("../models/ChatModel"); // your chat model
const Report = require("../models/ReportModel"); // your report model
const auth = require("../middleware/auth");

// GET chat for a report
router.get("/case/:reportId", auth, async (req, res) => {
  try {
let chat = await Chat.findOne({ report: req.params.reportId })
  .populate("messages.sender", "name")  // populate sender for messages
  .populate("participants", "name");
    // Create chat if not exists
    if (!chat) {
      const reportExists = await Report.findById(req.params.reportId);
      if (!reportExists) return res.status(404).json({ message: "Report not found" });

      chat = new Chat({
        report: req.params.reportId,
        participants: [req.user.id], // first participant
        messages: [],
      });
      await chat.save();
    }

    // Add user to participants if not already
    if (!chat.participants.some(p => p._id.toString() === req.user.id)) {
      chat.participants.push(req.user.id);
      await chat.save();
      chat = await Chat.findById(chat._id).populate("participants", "name");
    }

res.json({ 
  chatId: chat._id, 
  messages: chat.messages.map(m => ({
    ...m.toObject(),
    senderName: m.sender.name // populated name
  })) 
});  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// POST a new message
router.post("/case/:reportId/message", auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Message text required" });

    let chat = await Chat.findOne({ report: req.params.reportId });
    if (!chat) {
      // auto-create chat if not found
      const reportExists = await Report.findById(req.params.reportId);
      if (!reportExists) return res.status(404).json({ message: "Report not found" });

      chat = new Chat({
        report: req.params.reportId,
        participants: [req.user.id],
        messages: [],
      });
    }

const user = req.user; // auth middleware attaches user
const message = { 
  sender: req.user.id, 
  senderName: req.user.name,  // <-- add this
  text, 
  timestamp: new Date() 
};
chat.messages.push(message);
await chat.save();

// emit to room
if (req.io) req.io.to(chat._id.toString()).emit("receiveMessage", message);

    res.json({ success: true, message });
  } catch (err) {
    console.error("Chat POST error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;