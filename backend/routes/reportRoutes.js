import express from "express";
import { createReport, getReportsByCitizen } from "../controllers/reportController.js";

const router = express.Router();

router.post("/create", createReport);
router.get("/by-citizen/:id", getReportsByCitizen);

export default router;
