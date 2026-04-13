// frontend/src/components/DashboardNav.jsx
// Drop-in nav for Citizen, Volunteer, and Adopter dashboards.
// Shows the brand, an optional action button, a bell, the user pill
// (click → dropdown with Switch Role + Logout), and the hamburger.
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

/**
 * Props:
 *   role         – "Citizen" | "Volunteer" | "Adopter"
 *   userName     – string
 *   userAvatar   – string | null
 *   bellCount    – number (0 = hide badge)
 *   onBellClick  – fn
 *   onMenuClick  – fn  (hamburger)
 *   actionLabel  – string | null  (e.g. "+ Report Stray")
 *   onAction     – fn | null
 */
export default function DashboardNav({
  role,
  userName,
  userAvatar,
  bellCount = 0,
  onBellClick,
  onMenuClick,
  actionLabel,
  onAction,
}) {
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  // close dropdown on outside click
  useEffect(() => {
    if (!dropOpen) return;
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target))
        setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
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
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,247,209,0.85)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderBottom: "0.5px solid rgba(161,65,0,0.12)",
        boxShadow: "0 1px 12px rgba(161,65,0,0.06)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 20px",
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "22px" }}>🐾</span>
          <div>
            <div
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 900,
                fontSize: "16px",
                color: "#a14100",
                lineHeight: 1,
              }}
            >
              PawConnect
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "#b07050",
                lineHeight: 1,
                marginTop: "2px",
              }}
            >
              {role} Dashboard
            </div>
          </div>
        </div>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {/* Optional action button — hidden on mobile, shown md+ */}
          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="hidden sm:flex"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "linear-gradient(135deg,#a14100,#ea6a00)",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                padding: "7px 14px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                fontFamily: "inherit",
                whiteSpace: "nowrap",
              }}
            >
              {actionLabel}
            </button>
          )}

          {/* Bell */}
          {onBellClick && (
            <button
              onClick={onBellClick}
              style={{
                position: "relative",
                background: "rgba(255,255,255,0.7)",
                border: "0.5px solid rgba(161,65,0,0.15)",
                borderRadius: "10px",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#a14100",
              }}
            >
              <svg
                width="16"
                height="16"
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
                <span
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    background: "#ea6a00",
                    color: "#fff",
                    fontSize: "9px",
                    fontWeight: "700",
                    width: "18px",
                    height: "18px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {bellCount > 9 ? "9+" : bellCount}
                </span>
              )}
            </button>
          )}

          {/* Logout button — always visible */}
          <button
            onClick={handleLogout}
            title="Logout"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              background: "rgba(255,255,255,0.7)",
              border: "0.5px solid rgba(161,65,0,0.18)",
              borderRadius: "10px",
              padding: "7px 12px",
              cursor: "pointer",
              color: "#7c2d12",
              fontSize: "11px",
              fontWeight: "600",
              fontFamily: "inherit",
            }}
          >
            <LogoutIcon />
            <span className="hidden sm:inline">Logout</span>
          </button>

          {/* User pill → dropdown */}
          <div ref={dropRef} style={{ position: "relative" }}>
            <button
              onClick={() => setDropOpen((p) => !p)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "rgba(255,255,255,0.7)",
                border: "0.5px solid rgba(161,65,0,0.18)",
                borderRadius: "20px",
                padding: "4px 10px 4px 4px",
                cursor: "pointer",
              }}
            >
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt=""
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "26px",
                    height: "26px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#ffd09b,#ffb0b0)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "10px",
                    fontWeight: "700",
                    color: "#7c2d12",
                  }}
                >
                  {initials}
                </div>
              )}
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#7c2d12",
                }}
              >
                {(userName || "").split(" ")[0]}
              </span>
              <span style={{ fontSize: "9px", color: "#b07050" }}>▾</span>
            </button>

            {/* Dropdown */}
            {dropOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  background: "#fff",
                  border: "0.5px solid rgba(161,65,0,0.15)",
                  borderRadius: "14px",
                  minWidth: "170px",
                  boxShadow: "0 8px 32px rgba(161,65,0,0.14)",
                  overflow: "hidden",
                  zIndex: 100,
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: "10px 14px",
                    borderBottom: "0.5px solid rgba(161,65,0,0.1)",
                    background: "#FFF7F2",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#1a0a00",
                    }}
                  >
                    {userName}
                  </div>
                  <div
                    style={{
                      fontSize: "10px",
                      color: "#b07050",
                      marginTop: "1px",
                    }}
                  >
                    {role}
                  </div>
                </div>

                {/* Switch role */}
                <button
                  onClick={() => {
                    setDropOpen(false);
                    navigate("/chooserole");
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 14px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "#1a0a00",
                    textAlign: "left",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#FFF7F2")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "none")
                  }
                >
                  🔄 Switch Role
                </button>

                <div
                  style={{ height: "0.5px", background: "rgba(161,65,0,0.1)" }}
                />
              </div>
            )}
          </div>

          {/* Hamburger — for extra links */}
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4.5px",
                padding: "8px",
                background: "rgba(255,255,255,0.7)",
                border: "0.5px solid rgba(161,65,0,0.15)",
                borderRadius: "10px",
                cursor: "pointer",
              }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    display: "block",
                    width: "18px",
                    height: "1.5px",
                    background: "#a14100",
                    borderRadius: "2px",
                  }}
                />
              ))}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
