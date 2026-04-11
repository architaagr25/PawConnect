// frontend/src/pages/VolunteerDashboard.jsx
import React, { useEffect, useState } from "react";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";
import MyCaseReportModal from "../components/MyCaseReportModal";
import CompletedCaseReportModal from "../components/CompletedCaseReportModal";
import HamburgerMenu from "../components/HamburgerMenu";
import DashboardFooter from "../components/DashboardFooter";

const STATUS_COLOR = {
  Pending: { bg: "bg-amber-100", text: "text-amber-700", dot: "bg-amber-400" },
  Assigned: { bg: "bg-blue-100", text: "text-blue-700", dot: "bg-blue-400" },
  Rescued: { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" },
};

const TABS = [
  { key: "available", label: "Available", icon: "🗺️" },
  { key: "my", label: "My Cases", icon: "🐾" },
  { key: "completed", label: "Completed", icon: "✅" },
];

export default function VolunteerDashboard() {
  const [allReports, setAllReports] = useState([]);
  const [myCases, setMyCases] = useState([]);
  const [activeTab, setActiveTab] = useState("available");
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/reports/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAllReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Volunteer fetch error", err);
    }
  };

  const fetchMyCases = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/volunteer/my-cases", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMyCases(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("My cases fetch error", err);
    }
  };

  useEffect(() => {
    fetchReports();
    fetchMyCases();
  }, []);

  const availableReports = allReports.filter((r) => {
    if (!r || r.status === "Rescued") return false;
    const leadId =
      typeof r.leadVolunteer === "object"
        ? r.leadVolunteer?._id
        : r.leadVolunteer;
    if (leadId === user.id) return false;
    const isSupport = r.supportVolunteers?.some((v) => {
      const sid = typeof v === "object" ? v._id : v;
      return sid === user.id;
    });
    if (isSupport) return false;
    if (r.supportVolunteers?.length >= (r.maxSupportVolunteers || 5))
      return false;
    return true;
  });

  const assignedCases = myCases.filter((r) => r.status === "Assigned");
  const completedCases = myCases.filter((r) => r.status === "Rescued");

  const visibleReports =
    activeTab === "available"
      ? availableReports
      : activeTab === "my"
        ? assignedCases
        : completedCases;

  const tabCount = {
    available: availableReports.length,
    my: assignedCases.length,
    completed: completedCases.length,
  };

  const hamburgerLinks = [
    {
      label: "Available Cases",
      icon: "🗺️",
      onClick: () => setActiveTab("available"),
    },
    { label: "My Cases", icon: "🐾", onClick: () => setActiveTab("my") },
    {
      label: "Completed",
      icon: "✅",
      onClick: () => setActiveTab("completed"),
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
                Volunteer Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Active case pill */}
            {assignedCases.length > 0 && (
              <button
                onClick={() => setActiveTab("my")}
                className="hidden sm:flex items-center gap-1.5 bg-blue-50 border border-blue-200
                           text-blue-700 px-3 py-1.5 rounded-xl text-xs font-semibold"
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                {assignedCases.length} active
              </button>
            )}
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
        userRole="Volunteer"
        userAvatar={user.avatar || null}
      />

      {/* ── Hero banner ── */}
      <div className="bg-gradient-to-r from-[#A14100] to-[#EA6A00] px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Hello, {user.name?.split(" ")[0] || "Volunteer"} 🤝
          </h2>
          <p className="text-orange-100 mt-1 text-sm">
            Your work saves lives. Here's what needs attention today.
          </p>
        </div>
      </div>

      {/* ── Stats strip ── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 -mt-5">
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Available",
              value: availableReports.length,
              icon: "🗺️",
              color: "bg-orange-50 border-orange-200 text-orange-700",
            },
            {
              label: "My Cases",
              value: assignedCases.length,
              icon: "🐾",
              color: "bg-blue-50   border-blue-200   text-blue-700",
            },
            {
              label: "Completed",
              value: completedCases.length,
              icon: "✅",
              color: "bg-green-50  border-green-200  text-green-700",
            },
          ].map((s, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-3 sm:p-4 text-center ${s.color} shadow-sm`}
            >
              <p className="text-xl mb-0.5">{s.icon}</p>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-[11px] font-medium opacity-80">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main ── */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {/* Tab bar */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                          whitespace-nowrap transition shrink-0
                ${
                  activeTab === t.key
                    ? "bg-[#A14100] text-white shadow-sm"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-orange-50"
                }`}
            >
              {t.icon} {t.label}
              {tabCount[t.key] > 0 && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full
                  ${activeTab === t.key ? "bg-white/25 text-white" : "bg-orange-100 text-orange-700"}`}
                >
                  {tabCount[t.key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Grid */}
        {visibleReports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">
              {activeTab === "available"
                ? "🔍"
                : activeTab === "my"
                  ? "🐾"
                  : "✅"}
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-1">
              {activeTab === "available"
                ? "No available cases right now"
                : activeTab === "my"
                  ? "You haven't taken any cases yet"
                  : "No completed cases yet"}
            </h3>
            <p className="text-sm text-gray-500">
              {activeTab === "available"
                ? "Check back soon — new reports come in regularly."
                : activeTab === "my"
                  ? "Browse available cases and take lead on a rescue."
                  : "Your completed rescues will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleReports.map((r) => {
              const sc = STATUS_COLOR[r.status] || STATUS_COLOR.Pending;
              return (
                <div
                  key={r._id}
                  className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden"
                >
                  <div className="relative">
                    <img
                      src={r.imageUrl}
                      className="h-48 w-full object-cover cursor-pointer"
                      alt={r.animalType}
                      onClick={() => setSelected(r)}
                    />
                    <span
                      className={`absolute top-3 left-3 flex items-center gap-1.5
                                      text-xs font-semibold px-2.5 py-1 rounded-full
                                      ${sc.bg} ${sc.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {r.status}
                    </span>
                    {r.finalOutcome && (
                      <span
                        className="absolute top-3 right-3 text-xs font-semibold
                                       px-2.5 py-1 rounded-full bg-black/60 text-white"
                      >
                        {r.finalOutcome}
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="font-bold text-gray-800 capitalize">
                      {r.animalType}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      📍 {r.location?.address}
                    </p>

                    {/* My Cases buttons */}
                    {activeTab === "my" && (
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => setSelected({ ...r, openChat: false })}
                          className="flex-1 py-2 bg-gray-100 hover:bg-gray-200
                                     rounded-xl text-sm font-medium transition"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setSelected({ ...r, openChat: true })}
                          className="flex-1 py-2 bg-[#A14100] text-white
                                     rounded-xl text-sm font-semibold
                                     hover:bg-[#8f3900] transition"
                        >
                          💬 Chat
                        </button>
                      </div>
                    )}

                    {/* Completed buttons */}
                    {activeTab === "completed" && (
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() =>
                            setSelected({ ...r, openAdoptionChat: false })
                          }
                          className="flex-1 py-2 bg-gray-100 hover:bg-gray-200
                                     rounded-xl text-sm font-medium transition"
                        >
                          View
                        </button>
                        {r.finalOutcome === "Put for Adoption" && (
                          <button
                            onClick={() =>
                              setSelected({ ...r, openAdoptionChat: true })
                            }
                            className="flex-1 py-2 bg-[#A14100] text-white
                                       rounded-xl text-sm font-semibold
                                       hover:bg-[#8f3900] transition"
                          >
                            💬 Chat
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <DashboardFooter />

      {/* Modals */}
      {selected && (
        <>
          {activeTab === "my" && (
            <MyCaseReportModal
              report={selected}
              openChatInitially={selected?.openChat}
              onUpdate={(updated) => {
                setMyCases((prev) =>
                  prev.map((r) => (r._id === updated._id ? updated : r)),
                );
                setSelected(updated);
              }}
              onClose={() => {
                setSelected(null);
                fetchReports();
                fetchMyCases();
              }}
            />
          )}
          {activeTab === "available" && (
            <VolunteerReportDetailsModal
              report={selected}
              onSuccess={() => {
                fetchReports();
                fetchMyCases();
                setSelected(null);
              }}
              onClose={() => setSelected(null)}
            />
          )}
          {activeTab === "completed" && (
            <CompletedCaseReportModal
              report={selected}
              openAdoptionChatInitially={selected?.openAdoptionChat}
              onClose={() => setSelected(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
