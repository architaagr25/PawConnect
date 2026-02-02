const express = require("express");
const auth = require("../middleware/auth");
const {
  createReport,
  getReportsByCitizen,
  getAllReports,
  addUpdate,
  addTreatment,
  completeCase,
} = require("../controllers/reportController");

const router = express.Router();

router.post("/", auth, createReport);
router.get("/my", auth, getReportsByCitizen);
router.get("/all", getAllReports);
router.patch("/:id/addUpdate", auth, addUpdate);
router.patch("/:id/add-treatment", auth, addTreatment);
router.patch("/:id/complete", auth, completeCase);

module.exports = router;
