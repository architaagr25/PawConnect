require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const protectedRoutes = require("./routes/protected");
const authRoutes = require("./routes/auth");
const reportRoutes = require("./routes/report");
const uploadRoutes = require("./routes/upload");
const volunteerRoutes = require("./routes/volunteer");
const adopterRoutes = require("./routes/adopterRoutes");

const app = express();

// Test route
app.get("/", (req, res) => {
  res.send("Hello");
});

app.use(cors());

const path = require("path");

// ✅ Serve private uploads
app.use(
  "/uploads/private",
  express.static(path.join(__dirname, "uploads/private"))
);

app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Failed to connect:", err));

/* ------------------- ROUTES ------------------- */

// IMPORTANT ORDER FIX
app.use("/api/auth", authRoutes);
app.use("/api/volunteer", volunteerRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/upload", uploadRoutes);

// ⭐ Place adopter routes BEFORE protected generic routes
app.use("/api/adopter", adopterRoutes);

// LAST → protected routes
app.use("/api", protectedRoutes);

/* ------------------------------------------------ */

app.listen(5000, () => console.log("Backend is running"));