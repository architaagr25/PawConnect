import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config/api";
const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false); // ✅ success message state
  const [error, setError] = useState(""); // ✅ error message state
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ show success message
        setSuccess(true);
        // Optionally store JWT
        localStorage.setItem("token", data.token);
        // Clear form
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      } else {
        setError(data.message || "Signup failed!");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2 items-center space-x-2">
            <span className="text-[#FFB0B0] text-3xl">❤️</span>
            <button
              onClick={() => navigate("/")}
              className="text-[#8B4C2F] text-2xl font-semibold bg-transparent border-none cursor-pointer"
            >
              PawConnect
            </button>
          </div>
          <h2 className="text-2xl font-bold text-black">Join the PawChain</h2>
          <p className="text-gray-800">Start your journey of compassion</p>
        </div>

        {/* ✅ Success Message */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 text-center">
            🎉 Signup successful! You can now log in.
          </div>
        )}

        {/* ❌ Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>

          <div>
            <label className="block text-black font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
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
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>

          <div>
            <label className="block text-black font-medium mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black font-medium transition ${
              loading ? "opacity-70 cursor-not-allowed" : "hover:opacity-90"
            }`}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <p className="text-center text-black mt-4">
          {" "}
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-[#8B4C2F] font-medium hover:underline bg-transparent border-none cursor-pointer"
          >
            {" "}
            Sign in{" "}
          </button>{" "}
        </p>
      </div>
    </div>
  );
};

export default Signup;
