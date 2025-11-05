import Report from "../models/ReportModel.js";

// Create report
export const createReport = async (req, res) => {
  try {
    const { citizenId, imageUrl, animalType, description, location } = req.body;

    const report = new Report({
      citizenId,
      imageUrl,
      animalType,
      description,
      location,
      status: "Pending",
      updates: [
        { status: "Pending", message: "Report submitted successfully." }
      ],
    });

    await report.save();
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Fetch all reports by citizen
export const getReportsByCitizen = async (req, res) => {
  try {
    const reports = await Report.find({ citizenId: req.params.id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
