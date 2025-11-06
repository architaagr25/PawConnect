const express = require("express");
const router = express.Router();
const Report = require("../models/ReportModel");
const Notification = require("../models/NotificationModel");

// 🐾 POST: Create a new stray report
router.post("/create", async (req, res) => {
  try {
    const { citizenId, imageUrl, animalType, description, location } = req.body;

    const newReport = new Report({
      citizenId,
      imageUrl,
      animalType,
      description,
      location,
    });

    await newReport.save();

    // Create a notification (for citizen confirmation)
    const notif = new Notification({
      userId: citizenId,
      message: "Your stray report has been submitted successfully.",
    });
    await notif.save();

    res.status(201).json({ success: true, report: newReport });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 📋 GET: Reports by citizen
router.get("/by-citizen/:citizenId", async (req, res) => {
  try {
    const { citizenId } = req.params;
    const reports = await Report.find({ citizenId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🧩 GET: Specific report timeline (updates)
router.get("/:reportId/updates", async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json(report.updates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔔 PUT: Add update (used when volunteer updates rescue status)
router.put("/:reportId/add-update", async (req, res) => {
  try {
    const { status, message } = req.body;
    const report = await Report.findById(req.params.reportId);

    if (!report) return res.status(404).json({ message: "Report not found" });

    report.updates.push({ status, message });
    report.status = status;
    await report.save();

    // Notify citizen
    const notif = new Notification({
      userId: report.citizenId,
      message: `Your report status changed to: ${status}`,
    });
    await notif.save();

    res.json({ success: true, report });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
