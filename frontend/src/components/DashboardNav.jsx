// frontend/src/components/DashboardNav.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";

const LogoutIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

export default function DashboardNav({
  role,
  userName,
  userAvatar,
  bellCount = 0,
  onBellClick,
  actionLabel,
  onAction,
}) {
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    if (!dropOpen) return;
    const h = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target))
        setDropOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [dropOpen]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const initials = (userName || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header
      className="sticky top-0 z-50 border-b border-[#FFD09B]/50"
      style={{
        background: "rgba(255,247,209,0.93)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xl">🐾</span>
          <div>
            <p
              className="font-bold text-[#A14100] leading-none text-base"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              PawConnect
            </p>
            <p className="text-[10px] text-[#B07050] leading-none mt-0.5">
              {role} Dashboard
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="hidden sm:flex items-center gap-1.5 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#A14100,#EA6A00)" }}
            >
              {actionLabel}
            </button>
          )}

          {onBellClick && (
            <button
              onClick={onBellClick}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center text-[#A14100] border border-[#FFD09B] bg-white/70 hover:bg-white transition-colors"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {bellCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#EA6A00] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                  {bellCount > 9 ? "9+" : bellCount}
                </span>
              )}
            </button>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-[#7C2D12] text-xs font-semibold px-3 py-2 rounded-xl border border-[#FFD09B] bg-white/70 hover:bg-white transition-colors"
          >
            <LogoutIcon />
            <span className="hidden sm:inline">Logout</span>
          </button>

          <div ref={dropRef} className="relative">
            <button
              onClick={() => setDropOpen((p) => !p)}
              className="flex items-center gap-1.5 pl-1 pr-3 py-1 rounded-full border border-[#FFD09B] bg-white/70 hover:bg-white transition-colors"
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-[#7C2D12]"
                  style={{
                    background: "linear-gradient(135deg,#FFD09B,#FFB0B0)",
                  }}
                >
                  {initials}
                </div>
              )}
              <span className="text-xs font-semibold text-[#7C2D12] hidden sm:inline">
                {(userName || "").split(" ")[0]}
              </span>
              <span className="text-[9px] text-[#B07050]">▾</span>
            </button>

            {dropOpen && (
              <div className="absolute top-[calc(100%+8px)] right-0 bg-white border border-[#FFD09B]/60 rounded-2xl min-w-[160px] shadow-lg overflow-hidden z-50">
                <div className="px-3 py-2.5 border-b border-[#FFD09B]/40 bg-[#FFF7F2]">
                  <p className="text-xs font-bold text-[#1A0A00]">{userName}</p>
                  <p className="text-[10px] text-[#B07050]">{role}</p>
                </div>
                <button
                  onClick={() => {
                    setDropOpen(false);
                    navigate("/chooserole");
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-[#1A0A00] hover:bg-[#FFF7F2] transition-colors text-left"
                >
                  🔄 Switch Role
                </button>
                <div className="h-px bg-[#FFD09B]/40" />
                <button
                  onClick={() => {
                    setDropOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogoutIcon /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
