// frontend/src/pages/CitizenDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SpotStrayModal from "../components/SpotStrayModal";
import ReportDetailsModal from "../components/ReportDetailsModal";
import DashboardNav from "../components/DashboardNav";
import DashboardFooter from "../components/DashboardFooter";
import { useToast } from "../components/Toast";
import { createPortal } from "react-dom";
import API_BASE_URL from "../../config/api";
const STATUS_CONFIG = {
  Pending: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
    border: "border-[#FCD34D]",
  },
  Assigned: {
    bg: "bg-[#DBEAFE]",
    text: "text-[#1E40AF]",
    dot: "bg-[#3B82F6]",
    border: "border-[#93C5FD]",
  },
  Rescued: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
    border: "border-[#6EE7B7]",
  },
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
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/api/reports/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setReports(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load reports", "Please check your connection.");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    gsap.fromTo(
      ".c-card",
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, stagger: 0.07, duration: 0.5, ease: "power2.out" },
    );
  }, [reports, activeTab]);

  const tabs = [
    { key: "all", label: "All", count: reports.length },
    {
      key: "Pending",
      label: "Pending",
      count: reports.filter((r) => r.status === "Pending").length,
    },
    {
      key: "Assigned",
      label: "In Progress",
      count: reports.filter((r) => r.status === "Assigned").length,
    },
    {
      key: "Rescued",
      label: "Rescued",
      count: reports.filter((r) => r.status === "Rescued").length,
    },
  ];

  const visibleReports =
    activeTab === "all"
      ? reports
      : reports.filter((r) => r.status === activeTab);

  const stats = [
    {
      label: "Submitted",
      value: reports.length,
      icon: "📋",
      from: "#FFF7ED",
      to: "#FFEDD5",
      accent: "#EA580C",
    },
    {
      label: "In Progress",
      value: reports.filter((r) => r.status === "Assigned").length,
      icon: "🔄",
      from: "#EFF6FF",
      to: "#DBEAFE",
      accent: "#2563EB",
    },
    {
      label: "Rescued",
      value: reports.filter((r) => r.status === "Rescued").length,
      icon: "❤️",
      from: "#F0FDF4",
      to: "#DCFCE7",
      accent: "#16A34A",
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#FFF9F2" }}
    >
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=DM+Sans:wght@400;500;600&display=swap');`}</style>

      <DashboardNav
        role="Citizen"
        userName={user.name}
        userAvatar={user.avatar || null}
        actionLabel="➕ Report Stray"
        onAction={() => setOpenModal(true)}
      />

      {/* ── Hero ─────────────────────────────────────── */}
      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg,#A14100 0%,#C05500 40%,#EA6A00 100%)",
        }}
      >
        {/* decorative paw watermark */}
        <div
          className="absolute right-6 top-1/2 -translate-y-1/2 text-white/10 select-none pointer-events-none"
          style={{ fontSize: "120px", fontFamily: "serif", lineHeight: 1 }}
        >
          🐾
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-white">
            Welcome back, {user.name?.split(" ")[0] || "Friend"} 👋
          </h2>
          <p className="text-orange-100 mt-0.9 text-sm ">
            Every report you make helps an animal find safety.
          </p>
          <button
            onClick={() => setOpenModal(true)}
            className="mt-5 sm:hidden inline-flex items-center gap-2 bg-white text-[#A14100] text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-orange-50 transition-colors"
          >
            ➕ Report a Stray
          </button>
        </div>
      </div>

      {/* ── Stat cards floating up ───────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 -mt-5 z-10 relative">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {stats.map((s, i) => (
            <div
              key={i}
              className="c-card bg-white rounded-2xl border border-[#FFE4C4] shadow-sm p-4 flex flex-col items-center text-center hover:shadow-md transition-shadow"
            >
              <p
                className="text-2xl font-extrabold text-[#1A0A00]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                <AnimatedNumber value={s.value} />
              </p>
              <p className="text-[11px] text-[#8B6340] mt-0.5 font-medium">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ─────────────────────────────── */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        {/* Tab filter row */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h2
            className="text-xl font-bold text-[#1A0A00]"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            My Reports
          </h2>
          <div className="flex gap-2 flex-wrap">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === t.key
                    ? "text-white shadow-sm"
                    : "bg-white text-[#8B6340] border border-[#FFD09B] hover:bg-[#FFF7ED]"
                }`}
                style={
                  activeTab === t.key
                    ? { background: "linear-gradient(135deg,#A14100,#EA6A00)" }
                    : {}
                }
              >
                {t.label}
                {t.count > 0 && (
                  <span
                    className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === t.key
                        ? "bg-white/25 text-white"
                        : "bg-[#FFE4C4] text-[#A14100]"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {visibleReports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-[#FFF7ED] flex items-center justify-center text-4xl mb-4 border border-[#FFD09B]">
              🐾
            </div>
            <h3
              className="text-lg font-bold text-[#1A0A00] mb-2"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {activeTab === "all"
                ? "No reports yet"
                : `No ${activeTab.toLowerCase()} reports`}
            </h3>
            <p className="text-sm text-[#8B6340] mb-6 max-w-xs">
              {activeTab === "all"
                ? "Spotted a stray? Be the first to report it and help get them to safety."
                : "Check back soon — statuses update as volunteers respond."}
            </p>
            {activeTab === "all" && (
              <button
                onClick={() => setOpenModal(true)}
                className="text-white text-sm font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
                style={{
                  background: "linear-gradient(135deg,#A14100,#EA6A00)",
                }}
              >
                Report a Stray
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleReports.map((r) => {
              const sc = STATUS_CONFIG[r.status] || STATUS_CONFIG.Pending;
              return (
                <div
                  key={r._id}
                  onClick={() => setSelectedReport(r)}
                  className={`c-card bg-white rounded-2xl border overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all duration-200 ${sc.border}`}
                >
                  <div className="relative">
                    <img
                      src={r.imageUrl}
                      alt={r.animalType}
                      className="w-full h-44 object-cover"
                    />
                    {/* Gradient scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <span
                      className={`absolute top-3 left-3 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${sc.bg} ${sc.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {r.status === "Assigned" ? "In Progress" : r.status}
                    </span>
                    <p
                      className="absolute bottom-3 left-3 text-white text-sm font-bold capitalize drop-shadow"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {r.animalType}
                    </p>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between">
                    <p className="text-xs text-[#8B6340] truncate max-w-[160px]">
                      📍 {r.location?.address || "Unknown"}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] text-[#B07050]">
                        {new Date(r.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <span className="text-xs text-[#A14100] font-semibold">
                        →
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
