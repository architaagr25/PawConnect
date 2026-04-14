require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const protectedRoutes = require("./routes/protected");
const authRoutes = require("./routes/auth");
const reportRoutes = require("./routes/report");
const uploadRoutes = require("./routes/upload");
const volunteerRoutes = require("./routes/volunteer");
const adopterRoutes = require("./routes/adopterRoutes");
const adoptionRoutes = require("./routes/adoptionRoutes");
const chatRoutes = require("./routes/chat");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// ── CORS ──────────────────────────────────────────────────────────
// In production, FRONTEND_URL env var must be set to your Vercel URL
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy: origin not allowed"));
    },
    credentials: true,
  }),
);

app.use(express.json());

// Only serve private uploads in development (Render disk is ephemeral)
if (process.env.NODE_ENV !== "production") {
  app.use(
    "/uploads/private",
    express.static(path.join(__dirname, "uploads/private")),
  );
}

// Test route
app.get("/", (req, res) => res.send("PawConnect API running"));

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ Failed to connect:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/volunteer", volunteerRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/adopter", adopterRoutes);
app.use("/api/adoption", adoptionRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", protectedRoutes);
app.use("/api/admin", adminRoutes);

// Create HTTP server
const server = http.createServer(app);

// ── Socket.IO ─────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on(
    "sendMessage",
    async ({ roomId, message, senderId, senderName }) => {
      const Chat = require("./models/ChatModel");
      try {
        const chat = await Chat.findById(roomId);
        if (!chat || chat.status === "closed") return;

        const msg = {
          sender: senderId,
          senderName,
          text: message,
          timestamp: new Date(),
        };
        chat.messages.push(msg);
        await chat.save();

        io.to(roomId).emit("receiveMessage", msg);
      } catch (err) {
        console.error("Socket sendMessage error:", err.message);
      }
    },
  );

  socket.on(
    "sendAdoptionMessage",
    async ({ roomId, message, senderId, senderName }) => {
      const Chat = require("./models/ChatModel");
      try {
        const chat = await Chat.findById(roomId);
        if (!chat || chat.status === "closed") return;

        const msg = {
          sender: senderId,
          senderName,
          text: message,
          timestamp: new Date(),
        };
        chat.messages.push(msg);
        await chat.save();

        io.to(roomId).emit("receiveAdoptionMessage", msg);
      } catch (err) {
        console.error("Socket sendAdoptionMessage error:", err.message);
      }
    },
  );

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

module.exports.io = io;
module.exports.app = app;
module.exports.server = server;

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
