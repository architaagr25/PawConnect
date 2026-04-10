// backend/routes/adminRoutes.js
const express  = require("express");
const router   = express.Router();
const auth     = require("../middleware/auth");
const adminOnly = require("../middleware/adminMiddleware");
const {
  getAdminStats,
  getRecentAdoptions,
  getActivityFeed,
  getMonthlyChartData,
  getAnimalBreakdown,
  getAllReports,
  deleteReport,
} = require("../controllers/adminController");

router.get("/stats",            auth, adminOnly, getAdminStats);
router.get("/recent-adoptions", auth, adminOnly, getRecentAdoptions);
router.get("/activity-feed",    auth, adminOnly, getActivityFeed);
router.get("/monthly-chart",    auth, adminOnly, getMonthlyChartData);
router.get("/animal-breakdown", auth, adminOnly, getAnimalBreakdown);
router.get("/all-reports",      auth, adminOnly, getAllReports);
router.delete("/reports/:id",   auth, adminOnly, deleteReport);

module.exports = router;