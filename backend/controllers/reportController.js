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

// Fetch reports for logged-in citizen
exports.getReportsByCitizen = async (req, res) => {
  try {
    const reports = await Report.find({
      citizenId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
