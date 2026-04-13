// frontend/src/components/admin/AdminSidebar.jsx
import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  PiPawPrintFill,
  PiChatsFill,
  PiUsersFill,
  PiGearFill,
  PiHouseFill,
  PiDogFill,
  PiHeartFill,
  PiChartBarFill,
} from "react-icons/pi";

// destination keys: what each nav item navigates to
const NAV_ITEMS = [
  { icon: <PiHouseFill size={20} />, label: "Dashboard", dest: "overview" },
  { icon: <PiDogFill size={20} />, label: "Animals", dest: "animals" },
  { icon: <PiHeartFill size={20} />, label: "Adoptions", dest: "adoptions" },
  { icon: <PiUsersFill size={20} />, label: "Volunteers", dest: "volunteers" },
  { icon: <PiUsersFill size={20} />, label: "Adopters", dest: "adopters" },
  { icon: <PiChatsFill size={20} />, label: "Chat Monitor", dest: "chats" },
  { icon: <PiChartBarFill size={20} />, label: "Reports", dest: "reports" },
  { icon: <PiGearFill size={20} />, label: "Settings", dest: "settings" },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  activeNav,
  onNavigate,
}) {
  const sidebarRef = useRef(null);

  useEffect(() => {
    gsap.to(sidebarRef.current, {
      width: collapsed ? "72px" : "220px",
      duration: 0.35,
      ease: "power2.inOut",
    });
  }, [collapsed]);

  return (
    <aside
      ref={sidebarRef}
      className="bg-white shadow-lg flex flex-col overflow-hidden shrink-0 z-20"
      style={{ width: "220px", minHeight: "100vh" }}
    >
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-2.5 border-b border-pink-50">
        <PiPawPrintFill className="text-pink-500 shrink-0" size={26} />
        {!collapsed && (
          <span
            className="text-lg font-extrabold text-gray-700 tracking-tight"
            style={{ whiteSpace: "nowrap", overflow: "hidden" }}
          >
            PawConnect
          </span>
        )}
      </div>

      {/* Collapse toggle */}
      <div className="flex justify-center py-3 border-b border-pink-50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="bg-pink-50 hover:bg-pink-100 text-pink-500 p-1.5 rounded-full transition"
        >
          {collapsed ? (
            <FiChevronRight size={18} />
          ) : (
            <FiChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex flex-col mt-3 px-2 gap-1 flex-1">
        {!collapsed && (
          <p
            className="text-[10px] font-bold uppercase text-gray-400 px-3 mb-1 tracking-widest"
            style={{ whiteSpace: "nowrap", overflow: "hidden" }}
          >
            Main Menu
          </p>
        )}

        {NAV_ITEMS.map((item, i) => {
          const isActive = activeNav === i;
          return (
            <button
              key={i}
              onClick={() => onNavigate(item.dest, i)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-left
                          transition-colors duration-150
                          ${
                            isActive
                              ? "bg-[#fde8eb] text-[#d44e5e] font-bold"
                              : "text-gray-500 hover:bg-[#fde8eb] hover:text-[#d44e5e]"
                          }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && (
                <span
                  className="text-sm"
                  style={{ whiteSpace: "nowrap", overflow: "hidden" }}
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin profile pill */}
      {!collapsed && (
        <div className="m-3 p-3 bg-pink-50 rounded-xl flex items-center gap-2.5 border border-pink-100">
          <div
            className="w-8 h-8 rounded-full bg-pink-400 flex items-center justify-center
                          text-white font-bold text-sm shrink-0"
          >
            A
          </div>
          <div style={{ overflow: "hidden" }}>
            <p className="text-xs font-bold text-gray-700 truncate">
              Admin User
            </p>
            <p className="text-[10px] text-gray-400 truncate">
              admin@pawconnect.com
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
