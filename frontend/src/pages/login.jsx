import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Email:", email);
    console.log("Password:", password);
    // Add your login logic here
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2">
            <span className="text-[#FFB0B0] text-2xl mr-1">❤️</span>
            <span className="text-[#8B4C2F] text-2xl font-semibold">
              PawConnect
            </span>
          </div>
          <h2 className="text-2xl font-bold text-black">Welcome Back!</h2>
          <p className="text-gray-800">Continue your mission to save lives</p>
        </div>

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
            className="w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black font-medium hover:opacity-90 transition"
          >
            Sign In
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
