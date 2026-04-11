// backend/controllers/adoptionController.js
const AdoptionApplication = require("../models/AdoptionApplication");
const Report = require("../models/ReportModel");

// POST /api/adoption/apply/:reportId
const submitApplication = async (req, res) => {
  try {
    const { fullName, phone, address, reason, experience, spaceDescription } =
      req.body;
    const { reportId } = req.params;

    const existing = await AdoptionApplication.findOne({
      reportId,
      adopterId: req.user.id,
    });
    if (existing)
      return res
        .status(400)
        .json({ message: "You have already applied for this animal." });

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
    res.status(201).json({ message: "Application submitted", application });
  } catch (err) {
    console.error("submitApplication error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/adoption/check/:reportId
const checkApplication = async (req, res) => {
  try {
    const application = await AdoptionApplication.findOne({
      reportId: req.params.reportId,
      adopterId: req.user.id,
    });
    if (!application) return res.json({ exists: false });
    res.json({ exists: true, application });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/adoption/update/:reportId
const updateApplication = async (req, res) => {
  try {
    const { fullName, phone, address, reason, experience, spaceDescription } =
      req.body;
    const application = await AdoptionApplication.findOneAndUpdate(
      { reportId: req.params.reportId, adopterId: req.user.id },
      { fullName, phone, address, reason, experience, spaceDescription },
      { new: true },
    );
    if (!application)
      return res.status(404).json({ message: "Application not found" });
    res.json({ message: "Application updated", application });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/adoption/my
const getMyApplications = async (req, res) => {
  try {
    const applications = await AdoptionApplication.find({
      adopterId: req.user.id,
    })
      .populate({
        path: "reportId",
        populate: { path: "leadVolunteer", select: "name" },
      })
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/adoption/for-report/:reportId  (volunteer sees all applicants for their case)
const getApplicationsForReport = async (req, res) => {
  try {
    const applications = await AdoptionApplication.find({
      reportId: req.params.reportId,
    })
      .populate("adopterId", "name email")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/adoption/:id/volunteer-confirm
// Volunteer confirms they handed over the animal
const volunteerConfirm = async (req, res) => {
  try {
    const application = await AdoptionApplication.findById(
      req.params.id,
    ).populate("reportId");
    if (!application)
      return res.status(404).json({ message: "Application not found" });

    // Check the requester is the lead volunteer for this report
    const leadVolunteerId = application.reportId?.leadVolunteer?.toString();
    if (leadVolunteerId !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Only the lead volunteer can confirm handover" });
    }

    if (application.volunteerConfirmed) {
      return res.status(400).json({ message: "Handover already confirmed" });
    }

    application.volunteerConfirmed = true;
    application.status = "Awaiting Completion"; // awaiting adopter confirmation
    await application.save();

    res.json({
      message: "Handover confirmed. Waiting for adopter to confirm receipt.",
      application,
    });
  } catch (err) {
    console.error("volunteerConfirm error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/adoption/:id/adopter-confirm
// Adopter confirms they received the animal → marks adoption as Completed
const adopterConfirm = async (req, res) => {
  try {
    const application = await AdoptionApplication.findById(req.params.id);
    if (!application)
      return res.status(404).json({ message: "Application not found" });

    if (application.adopterId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Only the adopter can confirm receipt" });
    }

    if (application.adopterConfirmed) {
      return res.status(400).json({ message: "Already confirmed" });
    }

    if (!application.volunteerConfirmed) {
      return res
        .status(400)
        .json({ message: "Volunteer must confirm handover first" });
    }

    application.adopterConfirmed = true;
    application.status = "Completed";
    application.completedAt = new Date();
    await application.save();

    res.json({ message: "Adoption completed successfully! 🎉", application });
  } catch (err) {
    console.error("adopterConfirm error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  submitApplication,
  checkApplication,
  updateApplication,
  getMyApplications,
  getApplicationsForReport,
  volunteerConfirm,
  adopterConfirm,
};
