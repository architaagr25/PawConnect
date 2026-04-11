// backend/controllers/settingsController.js
const Settings = require("../models/Settings");

const DEFAULTS = {
  maintenanceMode:  false,
  maintenanceMessage: "PawConnect is currently undergoing scheduled maintenance. We'll be back shortly!",
  adoptionsOpen:    true,
  volunteerSignup:  true,
  publicReports:    true,
  emailNotifs:      true,
  platformName:     "PawConnect",
  supportEmail:     "support@pawconnect.com",
  maxSupportVols:   5,
  adoptionConfirmationMessage:
    "Thank you for applying! We will review your application shortly and get back to you.",
};

/* ── GET /api/settings  (public — used by login, adoption submit) ── */
exports.getSettings = async (req, res) => {
  try {
    const docs = await Settings.find({});
    const result = { ...DEFAULTS };
    docs.forEach((d) => { result[d.key] = d.value; });
    res.json(result);
  } catch (err) {
    console.error("getSettings:", err);
    res.status(500).json({ error: err.message });
  }
};

/* ── PUT /api/admin/settings  (admin only) ────────────────────── */
exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body; // { key: value, ... }
    const ops = Object.entries(updates).map(([key, value]) =>
      Settings.findOneAndUpdate(
        { key },
        { key, value },
        { upsert: true, new: true }
      )
    );
    await Promise.all(ops);

    // Return full settings after update
    const docs = await Settings.find({});
    const result = { ...DEFAULTS };
    docs.forEach((d) => { result[d.key] = d.value; });
    res.json(result);
  } catch (err) {
    console.error("updateSettings:", err);
    res.status(500).json({ error: err.message });
  }
};