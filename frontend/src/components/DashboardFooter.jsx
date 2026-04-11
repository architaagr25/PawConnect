// frontend/src/components/DashboardFooter.jsx
import React from "react";

export default function DashboardFooter() {
  return (
    <footer className="w-full mt-auto bg-white border-t border-orange-100 py-4 px-6">
      <div
        className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center
                      justify-between gap-2 text-sm text-gray-500"
      >
        <div className="flex items-center gap-1.5 font-semibold text-[#A14100]">
          <span>🐾</span>
          <span>PawConnect</span>
        </div>
        <p className="text-xs text-center">
          Made with <span className="text-red-500">❤️</span> · © 2025 PawConnect
          · All rights reserved
        </p>
        <div className="flex gap-4 text-xs">
          <button className="hover:text-[#A14100] transition">Privacy</button>
          <button className="hover:text-[#A14100] transition">Terms</button>
          <button className="hover:text-[#A14100] transition">Contact</button>
        </div>
      </div>
    </footer>
  );
}
