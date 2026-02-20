const Report = require("../models/ReportModel");
const User = require("../models/User");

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

    res.json({ message: "Rescue assigned", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.joinSupport = async (req, res) => {
  const volunteer = await User.findById(req.user.id).select("name");

  try {
    if (req.user.role !== "Volunteer")
      return res.status(403).json({ message: "Access denied" });

    const { reportId } = req.params;

    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.status === "Rescued")
      return res.status(400).json({ message: "Report already completed" });

    // ✅ NEW CHECK — support cannot join without lead
    if (!report.leadVolunteer) {
      return res.status(400).json({
        message: "A lead volunteer must be assigned before support can join",
      });
    }

    // ❌ Cannot join if lead is same person
    if (report.leadVolunteer?.toString() === req.user.id) {
      return res.status(400).json({ message: "Lead cannot join as support" });
    }

    // ❌ Max 5 support volunteers
    if (report.supportVolunteers.length >= 5) {
      return res.status(400).json({ message: "Support team is full" });
    }

    // ❌ Prevent duplicate join
    if (report.supportVolunteers.includes(req.user.id)) {
      return res.status(400).json({ message: "Already joined as support" });
    }

    report.supportVolunteers.push(req.user.id);

    report.updates.push({
      status: "Support Added",
      message: `Volunteer ${volunteer.name} joined as support`,
    });

    await report.save();

    res.json({ message: "Joined as support", report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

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
