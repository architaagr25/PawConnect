require("dotenv").config();

const express = require("express");
const cors = require("cors");

const mongoose = require("mongoose");
const protectedRoutes = require("./routes/protected");
const authRoutes = require("./routes/auth");
const reportRoutes = require("./routes/report");
const uploadRoutes = require("./routes/upload");
const volunteerRoutes = require("./routes/volunteer");
const adoptionRoutes = require("./routes/adoptionRoutes");

const app = express();
app.get("/", (req, res) => {
  res.send("Hello");
});
app.use(cors());
app.use(express.json());
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Failed to connect:", err));

app.use("/api/volunteer", volunteerRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);
app.use("/api/adopter", require("./routes/adopterRoutes"));
app.use("/api/adoption", adoptionRoutes);

app.listen(5000, () => console.log("Backend is running"));
