// frontend/src/pages/MaintenancePage.jsx
import React, { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";
export default function MaintenancePage() {
  const [message, setMessage] = useState(
    "PawConnect is currently undergoing scheduled maintenance. We'll be back shortly!",
  );

  useEffect(() => {
    // Fetch the custom maintenance message from backend
    fetch(`${API_BASE_URL}/api/admin/settings`)
      .then((r) => r.json())
      .then((data) => {
        if (data.maintenanceMessage) setMessage(data.maintenanceMessage);
      })
      .catch(() => {});
  }, []);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#FFF7D1] via-[#FFECC8] to-[#FFD09B]
                    flex items-center justify-center p-6"
    >
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
        {/* Animated paw */}
        <div className="text-7xl mb-6 animate-bounce">🐾</div>

        <h1 className="text-3xl font-extrabold text-[#8B4C2F] mb-3">
          Under Maintenance
        </h1>

        <p className="text-gray-600 leading-relaxed mb-6">{message}</p>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-[#FFB0B0] animate-pulse"
              style={{ animationDelay: `${i * 0.25}s` }}
            />
          ))}
        </div>

        <p className="text-sm text-gray-400">
          We appreciate your patience. Please check back soon.
        </p>

        <div className="mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            If you are an admin,{" "}
            <a
              href="/login"
              className="text-[#8B4C2F] font-semibold hover:underline"
            >
              click here to sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
