// backend/routes/auth.js
const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");
const auth    = require("../middleware/auth");

const router = express.Router();
router.use(express.json());

/* ── helper ──────────────────────────────────────────────────────── */
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role || null }, process.env.JWT_SECRET, { expiresIn: "7d" });

/* ── POST /api/auth/signup ───────────────────────────────────────── */
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (await User.findOne({ email }))
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, role: null });
    await newUser.save();

    const token = generateToken(newUser);
    res.status(201).json({
      message: "Signup successful",
      user: { id: newUser._id, name, email, role: null, isBlocked: false },
      token,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ── POST /api/auth/login ────────────────────────────────────────── */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ message: "Email & password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // ── Blocked check ──
    if (user.isBlocked) {
      return res.status(200).json({
        blocked: true,
        message: "Your account has been blocked by the admin. Please contact PawConnect support.",
      });
    }

    const token = generateToken(user);
    res.status(200).json({
      message: "Login successful",
      blocked: false,
      user: {
        id:        user._id,
        name:      user.name,
        email:     user.email,
        role:      user.role || null,
        isBlocked: user.isBlocked,
      },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ── POST /api/auth/set-role ─────────────────────────────────────── */
router.post("/set-role", auth, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["Citizen", "Volunteer", "Adopter"].includes(role))
      return res.status(400).json({ message: "Invalid role" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = role;
    await user.save();

    const newToken = generateToken(user);
    res.json({
      message: "Role set successfully",
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token: newToken,
    });
  } catch (err) {
    console.error("Set role error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ── GET /api/auth/me ────────────────────────────────────────────── */
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar || null });
  } catch (err) {
    console.error("ME route error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ── POST /api/auth/set-avatar ───────────────────────────────────── */
router.post("/set-avatar", auth, async (req, res) => {
  const { avatar } = req.body;
  const user = await User.findById(req.user.id);
  user.avatar = avatar;
  await user.save();
  res.json({ message: "Avatar updated", avatar });
});

module.exports = router;