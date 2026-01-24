const express = require("express");
const auth = require("../middleware/auth");
const {
  createReport,
  getReportsByCitizen,
  getAllReports,
} = require("../controllers/reportController");

const router = express.Router();

router.post("/", auth, createReport);
router.get("/my", auth, getReportsByCitizen);
router.get("/all", getAllReports);

module.exports = router;
