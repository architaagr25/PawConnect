const AdoptionApplication = require("../models/AdoptionApplication");
const Report = require("../models/ReportModel");

// POST /api/adoption/apply/:reportId
exports.submitApplication = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { fullName, phone, address, reason, experience, spaceDescription } =
      req.body;

    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Animal not found" });

    if (report.finalOutcome !== "Put for Adoption")
      return res
        .status(400)
        .json({ message: "This animal is not available for adoption" });

    const existing = await AdoptionApplication.findOne({
      reportId,
      adopterId: req.user.id,
    });

    if (existing)
      return res
        .status(400)
        .json({ message: "You already applied for this animal" });

    const application = new AdoptionApplication({
      reportId,
      adopterId: req.user.id,
      fullName,
      phone,
      address,
      reason,
      experience,
      spaceDescription,
    });

    await application.save();

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/adoption/check/:reportId
exports.checkApplication = async (req, res) => {
  try {
    const { reportId } = req.params;

    const application = await AdoptionApplication.findOne({
      reportId,
      adopterId: req.user.id,
    });

    if (!application) {
      return res.json({ exists: false });
    }

    res.json({ exists: true, application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/adoption/update/:reportId
exports.updateApplication = async (req, res) => {
  try {
    const { reportId } = req.params;

    const updated = await AdoptionApplication.findOneAndUpdate(
      { reportId, adopterId: req.user.id },
      req.body,
      { new: true },
    );

    if (!updated)
      return res.status(404).json({ message: "Application not found" });

    res.json({
      message: "Application updated successfully",
      application: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/adoption/my  — all applications for the logged-in adopter
exports.getMyApplications = async (req, res) => {
  try {
    const apps = await AdoptionApplication.find({ adopterId: req.user.id })
      .populate({
        path: "reportId",
        model: "Report",
        select:
          "animalType leadVolunteer description location citizenId breed species imageUrl caseId finalOutcome",
        populate: [
          { path: "citizenId", select: "name email" },
          { path: "leadVolunteer", select: "name" },
          { path: "supportVolunteers", select: "name" },
        ],
      })
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── NEW ──────────────────────────────────────────────────────────
// GET /api/adoption/for-report/:reportId
// Returns all adoption applications for a specific report.
// Only the lead volunteer of that report can access this.
exports.getApplicationsForReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    // Verify the requesting user is the lead volunteer for this report
    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });

    const leadId = report.leadVolunteer?.toString();
    if (leadId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Only the lead volunteer can view applicants" });
    }

    const applications = await AdoptionApplication.find({ reportId })
      .populate("adopterId", "name email avatar")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
