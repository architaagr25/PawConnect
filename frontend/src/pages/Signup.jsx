import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const [role, setRole] = useState("Citizen");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Role:", role);
    // Add your signup logic here
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2 items-center space-x-2">
            <span className="text-[#FFB0B0] text-3xl">❤️</span>
            <span className="text-[#8B4C2F] text-2xl font-semibold">
              PawConnect
            </span>
          </div>
          <h2 className="text-2xl font-bold text-black">Join the PawChain</h2>
          <p className="text-gray-800">Start your journey of compassion</p>
        </div>

        {/* Role Selection */}
        <div className="flex justify-between mb-5 bg-[#FFECC8] rounded-lg p-1">
          {["Citizen", "Volunteer", "Adopter"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`w-1/3 py-2 font-medium rounded-lg transition-all ${
                role === r
                  ? "bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black shadow-md"
                  : "text-[#8B4C2F]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <p className="text-center text-sm text-gray-700 mb-4">
          {role === "Citizen" &&
            "Report stray animals and track rescue progress"}
          {role === "Volunteer" &&
            "Help with rescues and manage adoption requests"}
          {role === "Adopter" && "Find your perfect furry companion"}
        </p>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-black font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              placeholder="John Doe"
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>

          <div>
            <label className="block text-black font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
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
              placeholder="••••••••"
              className="w-full border border-[#FFD09B] rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#FFB0B0]"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black font-medium hover:opacity-90 transition"
          >
            Create Account
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-black mt-4">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-[#8B4C2F] font-medium hover:underline bg-transparent border-none cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default Signup;
