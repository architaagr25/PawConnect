import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ChooseRole = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      name: "Citizen",
      description: "Report stray animals and track rescue progress",
      emoji: "🐾",
    },
    {
      name: "Volunteer",
      description: "Assist in rescues and manage adoption requests",
      emoji: "🤝",
    },
    {
      name: "Adopter",
      description: "Find and adopt your perfect furry companion",
      emoji: "🏠",
    },
  ];

  const handleContinue = () => {
    if (!selectedRole) {
      alert("Please select a role to continue!");
      return;
    }

    // Store selected role (so dashboards know user’s current role)
    localStorage.setItem("activeRole", selectedRole);

    // Navigate to corresponding dashboard
    navigate(`/dashboard/${selectedRole.toLowerCase()}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        {/* Logo */}
        <div className="flex justify-center mb-4 items-center space-x-2">
          <span className="text-[#FFB0B0] text-3xl">❤️</span>
          <span className="text-[#8B4C2F] text-2xl font-semibold">
            PawConnect
          </span>
        </div>

        <h2 className="text-2xl font-bold text-black mb-2">Choose Your Role</h2>
        <p className="text-gray-700 mb-6">
          Select how you’d like to contribute to our rescue community
        </p>

        {/* Role Buttons */}
        <div className="space-y-3 mb-6">
          {roles.map((role) => (
            <button
              key={role.name}
              onClick={() => setSelectedRole(role.name)}
              className={`w-full border rounded-lg p-4 text-left transition-all flex items-center justify-between ${
                selectedRole === role.name
                  ? "bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] shadow-md border-none"
                  : "border-[#FFD09B] bg-[#FFF7D1]/30 hover:bg-[#FFECC8]"
              }`}
            >
              <div>
                <h3
                  className={`font-semibold text-lg ${
                    selectedRole === role.name ? "text-black" : "text-[#8B4C2F]"
                  }`}
                >
                  {role.emoji} {role.name}
                </h3>
                <p className="text-sm text-gray-700">{role.description}</p>
              </div>
              {selectedRole === role.name && (
                <span className="text-[#8B4C2F] font-bold text-xl">✔️</span>
              )}
            </button>
          ))}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black font-medium hover:opacity-90 transition"
        >
          Continue as {selectedRole ? selectedRole : "—"}
        </button>

        {/* Optional: Switch Account */}
        <p className="text-center text-black mt-4">
          Not you?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-[#8B4C2F] font-medium hover:underline bg-transparent border-none cursor-pointer"
          >
            Sign in with another account
          </button>
        </p>
      </div>
    </div>
  );
};

export default ChooseRole;
