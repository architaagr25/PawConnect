// frontend/src/pages/CitizenDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SpotStrayModal from "../components/SpotStrayModal";
import ReportDetailsModal from "../components/ReportDetailsModal";
import HamburgerMenu from "../components/HamburgerMenu";
import DashboardFooter from "../components/DashboardFooter";
import { createPortal } from "react-dom";

const STATUS_COLOR = {
  Pending: { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-400" },
  Assigned: { bg: "bg-blue-100", text: "text-blue-700", dot: "bg-blue-400" },
  Rescued: { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" },
};

const AnimatedNumber = ({ value }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { innerText: 0 },
      {
        innerText: value,
        duration: 1.2,
        snap: { innerText: 1 },
        ease: "power1.out",
      },
    );
  }, [value]);
  return <span ref={ref}>0</span>;
};

export default function CitizenDashboard() {
  const [reports, setReports] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("my"); // "my"
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch("http://localhost:5000/api/reports/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    gsap.fromTo(
      ".citizen-card",
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.6, ease: "power2.out" },
    );
  }, [reports]);

  const stats = [
    {
      label: "Submitted",
      value: reports.length,
      icon: "📋",
      color: "from-orange-400 to-amber-400",
    },
    {
      label: "In Progress",
      value: reports.filter((r) => r.status === "Assigned").length,
      icon: "🔄",
      color: "from-blue-400 to-cyan-400",
    },
    {
      label: "Rescued",
      value: reports.filter((r) => r.status === "Rescued").length,
      icon: "❤️",
      color: "from-green-400 to-emerald-400",
    },
  ];

  const hamburgerLinks = [
    {
      label: "Report a Stray",
      icon: "➕",
      onClick: () => setOpenModal(true),
    },
    {
      label: "My Reports",
      icon: "📋",
      onClick: () => setActiveTab("my"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDF6F0] flex flex-col">
      {/* ── Top Nav ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🐾</span>
            <div>
              <h1 className="text-lg font-bold text-[#A14100] leading-tight">
                PawConnect
              </h1>
              <p className="text-[10px] text-gray-400 leading-none">
                Citizen Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpenModal(true)}
              className="hidden sm:flex items-center gap-2 bg-[#A14100] text-white
                         px-4 py-2 rounded-xl text-sm font-semibold
                         hover:bg-[#8f3900] transition active:scale-95"
            >
              <span>➕</span> Report Stray
            </button>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex flex-col gap-1.5 p-2 rounded-xl hover:bg-orange-50 transition"
            >
              <span className="block w-5 h-0.5 bg-[#A14100] rounded" />
              <span className="block w-5 h-0.5 bg-[#A14100] rounded" />
              <span className="block w-5 h-0.5 bg-[#A14100] rounded" />
            </button>
          </div>
        </div>
      </header>

      <HamburgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={hamburgerLinks}
        userName={user.name}
        userRole="Citizen"
        userAvatar={user.avatar || null}
      />

      {/* ── Hero banner ── */}
      <div className="bg-gradient-to-r from-[#A14100] to-[#EA6A00] px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Welcome back, {user.name?.split(" ")[0] || "Friend"} 👋
          </h2>
          <p className="text-orange-100 mt-1 text-sm">
            Every report you make helps an animal find safety.
          </p>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 -mt-5">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {stats.map((s, i) => (
            <div
              key={i}
              className="citizen-card bg-white rounded-2xl shadow-sm border border-orange-100
                            p-4 flex flex-col items-center text-center"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color}
                              flex items-center justify-center text-xl mb-2`}
              >
                {s.icon}
              </div>
              <p className="text-2xl font-bold text-gray-800">
                <AnimatedNumber value={s.value} />
              </p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {/* Tab bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("my")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition
                ${
                  activeTab === "my"
                    ? "bg-[#A14100] text-white shadow-sm"
                    : "bg-white text-gray-500 border border-gray-200 hover:bg-orange-50"
                }`}
            >
              My Reports
            </button>
          </div>

          {/* Mobile report button */}
          <button
            onClick={() => setOpenModal(true)}
            className="sm:hidden bg-[#A14100] text-white px-3 py-2 rounded-xl
                       text-sm font-semibold active:scale-95 transition"
          >
            ➕ Report
          </button>
        </div>

        {/* Reports grid */}
        {reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🐾</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">
              No reports yet
            </h3>
            <p className="text-gray-500 mb-6 max-w-xs">
              Spotted a stray? Be the first to report it and help get them to
              safety.
            </p>
            <button
              onClick={() => setOpenModal(true)}
              className="bg-[#A14100] text-white px-6 py-3 rounded-xl font-semibold
                         hover:bg-[#8f3900] transition"
            >
              Report a Stray
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((r) => {
              const sc = STATUS_COLOR[r.status] || STATUS_COLOR.Pending;
              return (
                <div
                  key={r._id}
                  onClick={() => setSelectedReport(r)}
                  className="citizen-card bg-white rounded-2xl shadow-sm border border-orange-100
                             overflow-hidden cursor-pointer hover:shadow-md hover:-translate-y-1
                             transition-all duration-200"
                >
                  <div className="relative">
                    <img
                      src={r.imageUrl}
                      alt={r.animalType}
                      className="w-full h-44 object-cover"
                    />
                    <span
                      className={`absolute top-3 left-3 flex items-center gap-1.5
                                      text-xs font-semibold px-2.5 py-1 rounded-full
                                      ${sc.bg} ${sc.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {r.status}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-bold text-gray-800 capitalize">
                      {r.animalType}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      📍 {r.location?.address || "Unknown location"}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-[11px] text-gray-400">
                        {new Date(r.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <span className="text-xs text-[#A14100] font-semibold">
                        View details →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <DashboardFooter />

      {openModal && (
        <SpotStrayModal
          onClose={() => {
            setOpenModal(false);
            fetchReports();
          }}
        />
      )}

      {selectedReport &&
        createPortal(
          <ReportDetailsModal
            report={selectedReport}
            onClose={() => {
              setSelectedReport(null);
              fetchReports();
            }}
          />,
          document.body,
        )}
    </div>
  );
}
