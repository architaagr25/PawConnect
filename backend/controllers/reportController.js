const Report = require("../models/ReportModel");

// Create report
exports.createReport = async (req, res) => {
  try {
    const { imageUrl, animalType, description, location } = req.body;

    const report = new Report({
      citizenId: req.user.id, // from JWT
      imageUrl,
      animalType,
      description,
      location,
      status: "Pending",
      updates: [
        {
          status: "Pending",
          message: "Report submitted successfully",
        },
      ],
    });

    await report.save();
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find({})
      .populate("citizenId", "name") 
      .populate("leadVolunteer", "name")
      .populate("supportVolunteers", "name")
      .sort({ createdAt: -1 });

    res.json(reports); // 🔥 send original reports with _id
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Fetch reports for logged-in citizen
exports.getReportsByCitizen = async (req, res) => {
  try {
    const reports = await Report.find({
      citizenId: req.user.id, // ✅ restore filtering
    })
      .populate("citizenId", "name") 
      .populate("leadVolunteer", "name")
      .populate("supportVolunteers", "name")
      .sort({ createdAt: -1 })
      .lean();

    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addUpdate = async (req, res) => {
  const { updateText } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  const leadId = report.leadVolunteer?._id ? report.leadVolunteer._id.toString() : report.leadVolunteer?.toString();
if (leadId !== req.user.id) {
  return res.status(403).json({ message: "Only lead volunteer can add updates" });
}

  report.updates.push({
    status: report.status,
    message: updateText,
  });

  await report.save();
  res.json(report);
};

exports.addTreatment = async (req, res) => {
  const { treatmentDetails } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });

  const leadId = report.leadVolunteer?._id ? report.leadVolunteer._id.toString() : report.leadVolunteer?.toString();
if (leadId !== req.user.id) {
  return res.status(403).json({ message: "Only lead volunteer can add treatment" });
}

  report.treatmentDetails = treatmentDetails;

  await report.save();
  res.json(report);
};

exports.completeCase = async (req, res) => {
  const { finalOutcome } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
const leadId = report.leadVolunteer?._id ? report.leadVolunteer._id.toString() : report.leadVolunteer?.toString();
if (leadId !== req.user.id) {
  return res.status(403).json({ message: "Only lead volunteer can complete case" });
}

  report.status = "Rescued";
  report.finalOutcome = finalOutcome;

  report.updates.push({
    status: "Rescued",
    message: `Case completed: ${finalOutcome}`,
  });

  await report.save();
  res.json(report);
};

// ------------------------------------------------------------
// ⭐ NEW: Fetch animals ready for adoption (Adopter Dashboard)
// ------------------------------------------------------------
exports.getAdoptionAnimals = async (req, res) => {
  try {
    const animals = await Report.find({
      finalOutcome: "Put for Adoption",
    }).populate("citizenId", "name email") .sort({ createdAt: -1 });

    res.json(animals);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch adoption animals" });
  }
};
