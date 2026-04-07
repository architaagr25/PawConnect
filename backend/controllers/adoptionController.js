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

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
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
exports.updateApplication = async (req, res) => {
  try {
    const { reportId } = req.params;

    const updated = await AdoptionApplication.findOneAndUpdate(
      { reportId, adopterId: req.user.id },
      req.body,
      { new: true }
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
// GET all adoption applications for logged in user
exports.getMyApplications = async (req, res) => {
  try {
    const apps = await AdoptionApplication.find({ adopterId: req.user.id })
      .populate({
        path: "reportId",
        model: "Report",
        select:"animalType leadVolunteer description location citizenId breed species imageUrl caseId finalOutcome",
        populate: 
          [{path: "citizenId", // populate reporter info
          select: "name email",},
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