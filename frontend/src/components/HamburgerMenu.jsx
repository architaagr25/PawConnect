// frontend/src/components/HamburgerMenu.jsx
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";

/**
 * Props:
 *  open       – boolean
 *  onClose    – fn
 *  links      – [{ label, icon, onClick }]  dashboard-specific quick links
 *  userName   – string
 *  userRole   – string
 *  userAvatar – string | null
 */
export default function HamburgerMenu({
  open,
  onClose,
  links = [],
  userName,
  userRole,
  userAvatar,
}) {
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSwitchRole = () => {
    onClose();
    navigate("/chooserole");
  };

  const initials = (userName || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[90] transition-opacity duration-300
          ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        ref={menuRef}
        className={`fixed top-0 right-0 h-full w-72 bg-white shadow-2xl z-[100]
                    flex flex-col transition-transform duration-300 ease-out
                    ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* User card */}
        <div className="bg-gradient-to-br from-[#A14100] to-[#EA6A00] px-6 py-8">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white text-2xl font-bold"
            aria-label="Close menu"
          >
            ✕
          </button>
          <div className="flex items-center gap-4 mt-2">
            {userAvatar ? (
              <img
                src={userAvatar}
                className="w-14 h-14 rounded-full border-2 border-white/50 object-cover"
              />
            ) : (
              <div
                className="w-14 h-14 rounded-full bg-white/20 border-2 border-white/40
                              flex items-center justify-center text-white font-bold text-xl"
              >
                {initials}
              </div>
            )}
            <div>
              <p className="text-white font-bold text-lg leading-tight">
                {userName || "User"}
              </p>
              <span className="inline-block mt-1 text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                {userRole || "Member"}
              </span>
            </div>
          </div>
        </div>

        {/* Quick links (dashboard-specific) */}
        {links.length > 0 && (
          <div className="px-4 py-4 border-b border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">
              Quick Navigation
            </p>
            {links.map((link, i) => (
              <button
                key={i}
                onClick={() => {
                  onClose();
                  link.onClick();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                           text-gray-700 hover:bg-orange-50 hover:text-orange-700
                           transition text-left text-sm font-medium"
              >
                <span className="text-lg">{link.icon}</span>
                {link.label}
              </button>
            ))}
          </div>
        )}

        {/* Fixed bottom actions */}
        <div className="px-4 py-4 mt-auto border-t border-gray-100 space-y-2">
          <button
            onClick={handleSwitchRole}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                       text-gray-700 hover:bg-orange-50 hover:text-orange-700
                       transition text-sm font-medium"
          >
            <span className="text-lg">🔄</span>
            Switch Role
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                       text-red-600 hover:bg-red-50 transition text-sm font-semibold"
          >
            <span className="text-lg">🚪</span>
            Logout
          </button>
        </div>

        {/* Footer branding */}
        <div className="px-6 py-3 border-t border-gray-100">
          <p className="text-[11px] text-gray-400 text-center">
            🐾 PawConnect © 2025
          </p>
        </div>
      </div>
    </>
  );
}
