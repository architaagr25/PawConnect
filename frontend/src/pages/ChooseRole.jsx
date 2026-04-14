// frontend/src/pages/ChooseRole.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, HandHeart, Heart } from "lucide-react";
import API_BASE_URL from "../../config/api";

const ChooseRole = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [existingRole, setExistingRole] = useState(null); // role already in DB

  const roles = [
    {
      name: "Citizen",
      description: "Report stray animals in your area",
      icon: <Users className="w-10 h-10 text-white" />,
    },
    {
      name: "Volunteer",
      description: "Help care for rescued animals",
      icon: <HandHeart className="w-10 h-10 text-white" />,
    },
    {
      name: "Adopter",
      description: "Find your perfect companion",
      icon: <Heart className="w-10 h-10 text-white" />,
    },
  ];

  // Pre-select whatever role the user already has
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const u = JSON.parse(stored);
      if (u.role && u.role !== "Admin") {
        setExistingRole(u.role);
        setSelectedRole(u.role);
      }
    }
  }, []);

  const handleContinue = async () => {
    if (!selectedRole) {
      alert("Please select a role to continue!");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Not logged in.");
        navigate("/login");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/auth/set-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: selectedRole }),
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to set role");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate(`/dashboard/${selectedRole.toLowerCase()}`);
    } catch (err) {
      console.error("Set role error:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#FFF7D1] to-[#FFECC8] p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl w-full text-center">
        <div className="flex justify-center mb-2">
          <span className="text-[#FFB0B0] text-2xl mr-1">❤️</span>
          <button
            onClick={() => navigate("/")}
            className="text-[#8B4C2F] text-2xl font-semibold bg-transparent border-none cursor-pointer"
          >
            PawConnect
          </button>
        </div>

        <p className="text-gray-800 mb-2 font-medium">
          {existingRole
            ? `You're currently logged in as a ${existingRole}. Switch roles or continue.`
            : "Choose your role to continue"}
        </p>

        {existingRole && (
          <p className="text-xs text-gray-400 mb-6">
            You can switch to a different role anytime — your data stays intact.
          </p>
        )}
        {!existingRole && <div className="mb-6" />}

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const isSelected = selectedRole === role.name;
            const isExisting = existingRole === role.name;
            return (
              <div
                key={role.name}
                onClick={() => setSelectedRole(role.name)}
                className={`cursor-pointer rounded-2xl p-8 transition-all border relative
                  ${
                    isSelected
                      ? "bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-black border-none shadow-md scale-105"
                      : "bg-[#FFF7D1]/30 border-[#FFD09B] hover:bg-[#FFECC8] text-[#8B4C2F]"
                  }`}
              >
                {/* "Current" badge */}
                {isExisting && (
                  <span
                    className="absolute top-3 right-3 text-[10px] font-bold bg-white/80
                                   text-[#8B4C2F] px-2 py-0.5 rounded-full border border-[#FFD09B]"
                  >
                    Current
                  </span>
                )}

                <div className="flex flex-col items-center text-center">
                  <div
                    className={`p-4 rounded-2xl mb-4 shadow-md
                    ${isSelected ? "bg-white/30" : "bg-gradient-to-br from-[#FFB0B0] to-[#FFD09B]"}`}
                  >
                    {role.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{role.name}</h3>
                  <p className="text-gray-800">{role.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleContinue}
          disabled={loading}
          className="mt-8 w-full py-3 rounded-lg bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0]
                     text-black font-medium hover:opacity-90 transition disabled:opacity-60"
        >
          {loading ? "Setting role..." : `Continue as ${selectedRole || "—"}`}
        </button>

        <p className="text-center text-black mt-4">
          Not you?{" "}
          <button
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
            className="text-[#8B4C2F] font-medium hover:underline bg-transparent border-none cursor-pointer"
          >
            Sign out
          </button>
        </p>
      </div>
    </div>
  );
};

export default ChooseRole;
