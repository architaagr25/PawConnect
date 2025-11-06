import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, HandHeart, Heart } from "lucide-react";

const ChooseRole = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);

  const roles = [
    {
      name: "Citizen",
      description: "Report stray animals in your area",
      icon: <Users className="w-10 h-10 text-white" />,
      path: "/dashboard/citizen",
    },
    {
      name: "Volunteer",
      description: "Help care for rescued animals",
      icon: <HandHeart className="w-10 h-10 text-white" />,
      path: "/dashboard/volunteer",
    },
    {
      name: "Adopter",
      description: "Find your perfect companion",
      icon: <Heart className="w-10 h-10 text-white" />,
      path: "/dashboard/adopter",
    },
  ];

  const handleContinue = () => {
    if (!selectedRole) {
      alert("Please select a role to continue!");
      return;
    }
    localStorage.setItem("activeRole", selectedRole);
    navigate(`/dashboard/${selectedRole.toLowerCase()}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl w-full text-center">
        {/* Header */}
        <div className="flex justify-center mb-2">
          <span className="text-[#FFB0B0] text-2xl mr-1">❤️</span>
          <button
            onClick={() => navigate("/")}
            className="text-[#8B4C2F] text-2xl font-semibold bg-transparent border-none cursor-pointer"
          >
            PawConnect
          </button>
        </div>
        <p className="text-gray-800 mb-8">Choose your role to continue</p>

        {/* Roles Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => (
            <div
              key={role.name}
              onClick={() => setSelectedRole(role.name)}
              className={`cursor-pointer rounded-2xl p-8 transition-all border ${
                selectedRole === role.name
                  ? "bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black border-none shadow-md scale-105"
                  : "bg-[#FFF7D1]/30 border-[#FFD09B] hover:bg-[#FFECC8] text-[#8B4C2F]"
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div
                  className={`p-4 rounded-2xl mb-4 shadow-md ${
                    selectedRole === role.name
                      ? "bg-white/30"
                      : "bg-gradient-to-br from-[#FFB0B0] to-[#FFD09B]"
                  }`}
                >
                  {role.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{role.name}</h3>
                <p className="text-gray-800">{role.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          className="mt-8 w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black font-medium hover:opacity-90 transition"
        >
          Continue as {selectedRole ? selectedRole : "—"}
        </button>

        {/* Switch Account */}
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
