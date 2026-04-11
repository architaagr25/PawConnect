const AdoptionApplication = require("../models/AdoptionApplication");
const Report = require("../models/ReportModel");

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
    res
      .status(201)
      .json({ message: "Application submitted successfully", application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.checkApplication = async (req, res) => {
  try {
    const application = await AdoptionApplication.findOne({
      reportId: req.params.reportId,
      adopterId: req.user.id,
    });
    if (!application) return res.json({ exists: false });
    res.json({ exists: true, application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateApplication = async (req, res) => {
  try {
    const updated = await AdoptionApplication.findOneAndUpdate(
      { reportId: req.params.reportId, adopterId: req.user.id },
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

exports.getApplicationsForReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });
    const leadId = report.leadVolunteer?.toString();
    if (leadId !== req.user.id)
      return res
        .status(403)
        .json({ message: "Only the lead volunteer can view applicants" });
    const applications = await AdoptionApplication.find({
      reportId: req.params.reportId,
    })
      .populate("adopterId", "name email avatar")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/adoption/:id/volunteer-confirm
exports.volunteerConfirm = async (req, res) => {
  try {
    const app = await AdoptionApplication.findById(req.params.id).populate({
      path: "reportId",
      select: "leadVolunteer",
    });
    if (!app) return res.status(404).json({ message: "Application not found" });
    const leadId = app.reportId?.leadVolunteer?.toString();
    if (leadId !== req.user.id)
      return res
        .status(403)
        .json({ message: "Only the lead volunteer can confirm handover" });
    if (app.status === "Completed")
      return res.status(400).json({ message: "Adoption already completed" });
    if (app.status !== "Approved" && app.status !== "Awaiting Completion")
      return res
        .status(400)
        .json({ message: "Application must be Approved before confirming" });
    app.volunteerConfirmed = true;
    if (app.adopterConfirmed) {
      app.status = "Completed";
      app.completedAt = new Date();
    } else app.status = "Awaiting Completion";
    await app.save();
    res.json({ message: "Volunteer confirmation recorded", application: app });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PATCH /api/adoption/:id/adopter-confirm
exports.adopterConfirm = async (req, res) => {
  try {
    const app = await AdoptionApplication.findById(req.params.id);
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (app.adopterId.toString() !== req.user.id)
      return res
        .status(403)
        .json({ message: "Only the adopter can confirm receipt" });
    if (app.status === "Completed")
      return res.status(400).json({ message: "Adoption already completed" });
    if (app.status !== "Approved" && app.status !== "Awaiting Completion")
      return res
        .status(400)
        .json({ message: "Application must be Approved before confirming" });
    app.adopterConfirmed = true;
    if (app.volunteerConfirmed) {
      app.status = "Completed";
      app.completedAt = new Date();
    } else app.status = "Awaiting Completion";
    await app.save();
    res.json({ message: "Adopter confirmation recorded", application: app });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
