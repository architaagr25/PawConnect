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

    if (report.status !== "Pending") {
      return res.status(400).json({ message: "This case is already assigned" });
    }

    const volunteer = await User.findById(req.user.id).select("name");

    report.status = "Assigned";
    report.leadVolunteer = req.user.id;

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
  try {
    if (req.user.role !== "Volunteer")
      return res.status(403).json({ message: "Access denied" });

    const { reportId } = req.params;

    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    if (report.status === "Rescued")
      return res.status(400).json({ message: "Report already completed" });

    // Add support volunteer only if not added before
    if (!report.supportVolunteers.includes(req.user.id)) {
      report.supportVolunteers.push(req.user.id);
    }

    if (report.status === "Pending") {
      report.status = "Assigned";
    }

    report.updates.push({
      status: "Support Added",
      message: `${req.user.name} joined as support`,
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
  }).sort({ createdAt: -1 });

  res.json(reports);
};
