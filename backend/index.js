require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const protectedRoutes = require("./routes/protected");
const authRoutes = require("./routes/auth");

//NEW ROUTES
const reportRoutes = require("./routes/reportRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

app.get("/", (req, res) => {
  res.send("Hello");
});

app.use(cors());
app.use(express.json());

//Database connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Failed to connect:", err));

//Existing routes
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);

// New routes for Citizen Dashboard
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);

app.listen(5000, () => console.log("🚀 Backend is running"));
