const Report = require("../models/ReportModel");
const User = require("../models/User");

/**
 * Volunteer takes lead on a rescue
 * POST /api/volunteer/lead/:reportId
 */
exports.leadRescue = async (req, res) => {
  try {
    // 🔒 Role check
    if (req.user.role !== "Volunteer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { reportId } = req.params;

    // 🐾 Find report
    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    // 🚫 Prevent re-assigning
    if (report.status !== "Pending") {
      return res
        .status(400)
        .json({ message: "Report is already assigned or rescued" });
    }

    // 👤 Fetch volunteer name
    const volunteer = await User.findById(req.user.id).select("name");

    // ✅ Assign rescue
    report.status = "Assigned";
    report.updates.push({
      status: "Assigned",
      message: `Volunteer ${volunteer.name} took lead on this rescue`,
    });

    await report.save();

    res.json({
      message: "Rescue assigned successfully",
      report,
    });
  } catch (err) {
    console.error("Lead rescue error:", err);
    res.status(500).json({ error: err.message });
  }
};
