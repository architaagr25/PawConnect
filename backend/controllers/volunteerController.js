const Report = require("../models/ReportModel");
const User = require("../models/User");
const Chat = require("../models/ChatModel");

/**
 * Volunteer takes lead on a rescue
 * POST /api/volunteer/lead/:reportId
 */
exports.leadRescue = async (req, res) => {
  try {
    if (req.user.role !== "Volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { reportId } = req.params;
    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.leadVolunteer) {
      return res.status(400).json({ message: "Lead already assigned" });
    }

    const volunteer = await User.findById(req.user.id).select("name");

    report.leadVolunteer = req.user.id;
    report.status = "Assigned";

    report.updates.push({
      status: "Assigned",
      message: `Volunteer ${volunteer.name} took lead on this rescue`,
    });

    await report.save();

    // ✅ Create chat room for this case with lead volunteer
    const existingChat = await Chat.findOne({ report: report._id });
    if (!existingChat) {
      const chat = new Chat({
        report: report._id,
        participants: [req.user.id], // lead only initially
        messages: [],
      });
      await chat.save();
    }

    res.json({ message: "Rescue assigned", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Volunteer joins as support
 * POST /api/volunteer/support/:reportId
 */
exports.joinSupport = async (req, res) => {
  try {
    if (req.user.role !== "Volunteer")
      return res.status(403).json({ message: "Access denied" });

    const { reportId } = req.params;
    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.status === "Rescued")
      return res.status(400).json({ message: "Report already completed" });

    if (!report.leadVolunteer) {
      return res.status(400).json({
        message: "A lead volunteer must be assigned before support can join",
      });
    }

    if (report.leadVolunteer.toString() === req.user.id)
      return res.status(400).json({ message: "Lead cannot join as support" });

    if (report.supportVolunteers.length >= 5)
      return res.status(400).json({ message: "Support team is full" });

    if (report.supportVolunteers.includes(req.user.id))
      return res.status(400).json({ message: "Already joined as support" });

    report.supportVolunteers.push(req.user.id);

    const volunteer = await User.findById(req.user.id).select("name");
    report.updates.push({
      status: "Support Added",
      message: `Volunteer ${volunteer.name} joined as support`,
    });

    await report.save();

    // ✅ Add support volunteer to chat
    const chat = await Chat.findOne({ report: report._id });
    if (chat && !chat.participants.includes(req.user.id)) {
      chat.participants.push(req.user.id);
      await chat.save();
    }

    res.json({ message: "Joined as support", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get all cases assigned to this volunteer
 */
exports.getMyCases = async (req, res) => {
  if (req.user.role !== "Volunteer")
    return res.status(403).json({ message: "Access denied" });

  const reports = await Report.find({
    $or: [{ leadVolunteer: req.user.id }, { supportVolunteers: req.user.id }],
  })
    .populate("leadVolunteer", "name")
    .populate("supportVolunteers", "name")
    .sort({ createdAt: -1 });

  res.json(reports);
};

/**
 * Mark a case as completed
 * PATCH /api/volunteer/complete/:reportId
 */
exports.completeCase = async (req, res) => {
  try {
    const { reportId } = req.params;
    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.status === "Rescued")
      return res.status(400).json({ message: "Case already completed" });

    report.status = "Rescued";
    report.updates.push({
      status: "Rescued",
      message: `Case completed by volunteer`,
    });

    await report.save();

    // ✅ Close associated chat
    const chat = await Chat.findOne({ report: report._id });
    if (chat) {
      chat.status = "closed";
      await chat.save();
    }

    res.json({ message: "Case marked as completed", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};