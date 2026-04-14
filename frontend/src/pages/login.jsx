// frontend/src/pages/login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config/api";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid credentials!");
        return;
      }

      if (data.blocked) {
        setError(
          "🚫 Your account has been blocked by the admin. Please contact PawConnect support.",
        );
        return;
      }

      setSuccess(true);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      const { role } = data.user;

      // Admin always goes straight to dashboard — no maintenance check
      if (role === "Admin") {
        setTimeout(() => navigate("/admin-dashboard"), 1000);
        return;
      }

      // For non-admin: check maintenance mode first
      try {
        const settingsRes = await fetch(`${API_BASE_URL}/api/admin/settings`);
        const settings = await settingsRes.json();
        if (settings.maintenanceMode) {
          setTimeout(() => navigate("/maintenance"), 1000);
          return;
        }
      } catch {
        // If settings fetch fails, continue normally
      }

      // Normal redirect → always chooserole
      setTimeout(() => navigate("/chooserole"), 1000);
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2">
            <span className="text-[#FFB0B0] text-2xl mr-1">❤️</span>
            <button
              onClick={() => navigate("/")}
              className="text-[#8B4C2F] text-2xl font-semibold bg-transparent border-none cursor-pointer"
            >
              PawConnect
            </button>
          </div>
          <h2 className="text-2xl font-bold text-black">Welcome Back!</h2>
          <p className="text-gray-800">Continue your mission to save lives</p>
        </div>

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 text-center">
            ✅ Login successful! Redirecting…
          </div>
        )}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>
          <div>
            <label className="block text-black font-medium mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0]
                              text-black font-medium transition
                              ${loading ? "opacity-70 cursor-not-allowed" : "hover:opacity-90"}`}
          >
            {loading ? "Signing In…" : "Sign In"}
          </button>
        </form>

        <p className="text-center text-black mt-4">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/signup")}
            className="text-[#8B4C2F] font-medium hover:underline bg-transparent border-none cursor-pointer"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
