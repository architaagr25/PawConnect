// backend/routes/adminRoutes.js
const express   = require("express");
const router    = express.Router();
const auth      = require("../middleware/auth");
const adminOnly = require("../middleware/adminMiddleware");
const {
  getAdminStats, getRecentAdoptions, getActivityFeed,
  getMonthlyChartData, getAnimalBreakdown,
  getAllReports, deleteReport,
  getVolunteers, blockVolunteer, unblockVolunteer,
  getAdopters, updateAdopterApplicationStatus,
  getNotifications, globalSearch,
} = require("../controllers/adminController");

const { getSettings, updateSettings } = require("../controllers/settingsController");

// Stats & charts
router.get("/stats",            auth, adminOnly, getAdminStats);
router.get("/recent-adoptions", auth, adminOnly, getRecentAdoptions);
router.get("/activity-feed",    auth, adminOnly, getActivityFeed);
router.get("/monthly-chart",    auth, adminOnly, getMonthlyChartData);
router.get("/animal-breakdown", auth, adminOnly, getAnimalBreakdown);

// Reports
router.get("/all-reports",      auth, adminOnly, getAllReports);
router.delete("/reports/:id",   auth, adminOnly, deleteReport);

// Volunteers
router.get("/volunteers",                auth, adminOnly, getVolunteers);
router.patch("/volunteers/:id/block",    auth, adminOnly, blockVolunteer);
router.patch("/volunteers/:id/unblock",  auth, adminOnly, unblockVolunteer);

// Adopters
router.get("/adopters",                              auth, adminOnly, getAdopters);
router.patch("/adopters/:applicationId/status",      auth, adminOnly, updateAdopterApplicationStatus);

// Notifications
router.get("/notifications",    auth, adminOnly, getNotifications);

// Global search
router.get("/search",           auth, adminOnly, globalSearch);

// Settings (admin only update, public get)
router.get("/settings",         getSettings);           // public — used by login & adopters
router.put("/settings",         auth, adminOnly, updateSettings);

module.exports = router;