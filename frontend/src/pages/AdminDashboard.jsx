// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useRef, useCallback, useEffect } from "react";
import { gsap } from "gsap";
import { FiSearch, FiX } from "react-icons/fi";
import { PiBellFill } from "react-icons/pi";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminStatCards from "../components/admin/AdminStatCards";
import AdminCharts from "../components/admin/AdminCharts";
import AdminRecentAdoptions from "../components/admin/AdminRecentAdoptions";
import AdminActivityFeed from "../components/admin/AdminActivityFeed";
import AdminAllReports from "../components/admin/AdminAllReports";
import AdminVolunteers from "../components/admin/AdminVolunteers";
import AdminAdopters from "../components/admin/AdminAdopters";
import AdminChatMonitor from "../components/admin/AdminChatMonitor";
import AdminSettings from "../components/admin/AdminSettings";
import AdminNotifications from "../components/admin/AdminNotifications";
import { useAdminData } from "../hooks/useAdminData";
import API_BASE_URL from "../../config/api";
const TABS = [
  { key: "overview", label: "📊 Overview" },
  { key: "reports", label: "🐾 All Reports" },
  { key: "volunteers", label: "🤝 Volunteers" },
  { key: "adopters", label: "❤️ Adopters" },
  { key: "chats", label: "💬 Chat Monitor" },
  { key: "settings", label: "⚙️ Settings" },
];

const DEST_TO_TAB = {
  overview: "overview",
  animals: "overview",
  adoptions: "overview",
  volunteers: "volunteers",
  adopters: "adopters",
  chats: "chats",
  reports: "reports",
  settings: "settings",
};

const TAB_TO_NAV = {
  overview: 0,
  reports: 6,
  volunteers: 3,
  adopters: 4,
  chats: 5,
  settings: 7,
};

export default function AdminDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [chartSpotlight, setChartSpotlight] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null); // null = not searched
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const mainRef = useRef(null);
  const adoptionsSectRef = useRef(null);
  const chartWrapRef = useRef(null);
  const notifPanelRef = useRef(null);
  const searchRef = useRef(null);
  const searchDebounce = useRef(null);

  const token = localStorage.getItem("token");

  const {
    stats,
    recentAdoptions,
    activityFeed,
    chartData,
    animalBreakdown,
    loading,
    error,
    refetch,
  } = useAdminData();

  /* ── fetch unread notification count on mount ────────────────── */
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const read = new Set(
          JSON.parse(localStorage.getItem("admin_read_notifs") || "[]"),
        );
        const unread = (data.notifications || []).filter(
          (n) => !read.has(n.id),
        ).length;
        setNotifCount(unread);
      } catch {
        /* silent */
      }
    };
    fetchCount();
  }, [token]);

  /* ── notification panel slide animation ─────────────────────── */
  useEffect(() => {
    if (!notifPanelRef.current) return;
    if (showNotifPanel) {
      gsap.fromTo(
        notifPanelRef.current,
        { x: "100%", opacity: 0 },
        { x: "0%", opacity: 1, duration: 0.35, ease: "power3.out" },
      );
    } else {
      gsap.to(notifPanelRef.current, {
        x: "100%",
        opacity: 0,
        duration: 0.25,
        ease: "power2.in",
      });
    }
  }, [showNotifPanel]);

  /* ── chart spotlight ─────────────────────────────────────────── */
  const doSpotlight = useCallback((on) => {
    if (!chartWrapRef.current) return;
    if (on) {
      chartWrapRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      gsap.to(chartWrapRef.current, {
        scale: 1.03,
        boxShadow: "0 24px 60px rgba(232,106,120,0.18)",
        duration: 0.4,
        ease: "power2.out",
      });
    } else {
      gsap.to(chartWrapRef.current, {
        scale: 1,
        boxShadow: "none",
        duration: 0.35,
        ease: "power2.inOut",
      });
    }
  }, []);

  useEffect(() => {
    if (activeTab === "overview") doSpotlight(chartSpotlight);
  }, [chartSpotlight, activeTab, doSpotlight]);

  /* ── search ──────────────────────────────────────────────────── */
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults(null);
      return;
    }
    clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/admin/search?q=${encodeURIComponent(searchQuery)}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        const data = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults(null);
      } finally {
        setSearchLoading(false);
      }
    }, 400);
  }, [searchQuery, token]);

  /* ── sidebar navigation ──────────────────────────────────────── */
  const handleNavigate = useCallback(
    (dest, navIndex) => {
      setActiveNav(navIndex);
      setSearchQuery("");
      setSearchResults(null);
      setShowNotifPanel(false);

      const targetTab = DEST_TO_TAB[dest] || "overview";

      if (dest === "animals") {
        setActiveTab("overview");
        setChartSpotlight((prev) => {
          const next = !prev;
          setTimeout(() => doSpotlight(next), 80);
          return next;
        });
        return;
      }

      if (chartSpotlight && dest !== "animals") {
        setChartSpotlight(false);
        doSpotlight(false);
      }

      setActiveTab(targetTab);

      if (dest === "adoptions") {
        setTimeout(
          () =>
            adoptionsSectRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            }),
          100,
        );
      } else {
        setTimeout(
          () => mainRef.current?.scrollTo({ top: 0, behavior: "smooth" }),
          60,
        );
      }
    },
    [chartSpotlight, doSpotlight],
  );

  /* ── tab bar click ───────────────────────────────────────────── */
  const handleTabClick = (key) => {
    setActiveTab(key);
    setSearchQuery("");
    setSearchResults(null);
    if (chartSpotlight) {
      setChartSpotlight(false);
      doSpotlight(false);
    }
    if (TAB_TO_NAV[key] !== undefined) setActiveNav(TAB_TO_NAV[key]);
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── navigate from search result ─────────────────────────────── */
  const handleSearchNav = (tab) => {
    setSearchQuery("");
    setSearchResults(null);
    handleTabClick(tab);
  };

  const totalSearchResults = searchResults
    ? searchResults.reports?.length +
      searchResults.volunteers?.length +
      searchResults.adopters?.length
    : 0;

  return (
    <div
      style={{ fontFamily: "'Nunito', sans-serif" }}
      className="flex bg-[#f7f2ef] min-h-screen"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2b8bf; border-radius: 10px; }
      `}</style>

      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        activeNav={activeNav}
        onNavigate={handleNavigate}
      />

      {/* ── NOTIFICATION PANEL (slide-in from right) ─────────────── */}
      {showNotifPanel && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowNotifPanel(false)}
        >
          <div
            ref={notifPanelRef}
            className="absolute top-0 right-0 h-full w-full sm:w-[420px] bg-white shadow-2xl
                       flex flex-col overflow-hidden"
            style={{ transform: "translateX(100%)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <AdminNotifications onClose={() => setShowNotifPanel(false)} />
          </div>
        </div>
      )}

      <main ref={mainRef} className="flex-1 overflow-auto">
        {/* ── Top bar ──────────────────────────────────────────────── */}
        <div
          className="sticky top-0 z-10 bg-[#f7f2ef]/90 backdrop-blur-sm
                        px-4 sm:px-7 py-4 flex justify-between items-center
                        border-b border-pink-100 gap-3"
        >
          <div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-800 leading-tight">
              Admin Dashboard
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
              {activeTab === "overview" && "Platform overview & analytics"}
              {activeTab === "reports" && "All rescue reports — past & present"}
              {activeTab === "volunteers" && "Volunteer management"}
              {activeTab === "adopters" && "Adoption applications"}
              {activeTab === "chats" && "Live volunteer case chats"}
              {activeTab === "settings" && "Platform configuration"}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* ── Search ────────────────────────────────────────────── */}
            <div className="relative hidden sm:block" ref={searchRef}>
              <FiSearch
                className="absolute left-3 top-2.5 text-gray-400 z-10"
                size={15}
              />
              <input
                type="text"
                placeholder="Search reports, volunteers, adopters…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                className="py-2 pl-9 pr-8 rounded-xl bg-white shadow-sm border border-pink-100
                           text-sm w-44 sm:w-64 focus:outline-none focus:ring-2 focus:ring-pink-200
                           focus:w-72 transition-all duration-300"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults(null);
                  }}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  <FiX size={14} />
                </button>
              )}

              {/* Search dropdown */}
              {searchOpen && searchQuery.length >= 2 && (
                <div
                  className="absolute top-full mt-2 right-0 w-80 bg-white rounded-2xl shadow-xl
                                border border-gray-100 z-50 overflow-hidden"
                >
                  {searchLoading ? (
                    <div className="p-4 text-center text-sm text-gray-400 animate-pulse">
                      Searching…
                    </div>
                  ) : !searchResults || totalSearchResults === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-400">
                      No results for "{searchQuery}"
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {/* Reports */}
                      {searchResults.reports?.length > 0 && (
                        <div>
                          <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Reports ({searchResults.reports.length})
                          </p>
                          {searchResults.reports.map((r) => (
                            <button
                              key={r._id}
                              onClick={() => handleSearchNav("reports")}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-pink-50 text-left transition-colors"
                            >
                              {r.imageUrl && (
                                <img
                                  src={r.imageUrl}
                                  alt=""
                                  className="w-8 h-8 rounded-lg object-cover shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-700 capitalize truncate">
                                  {r.animalType}
                                </p>
                                <p className="text-xs text-gray-400 truncate">
                                  {r.location?.address || "—"}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Volunteers */}
                      {searchResults.volunteers?.length > 0 && (
                        <div>
                          <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Volunteers ({searchResults.volunteers.length})
                          </p>
                          {searchResults.volunteers.map((v) => (
                            <button
                              key={v._id}
                              onClick={() => handleSearchNav("volunteers")}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-pink-50 text-left transition-colors"
                            >
                              <div
                                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FFB0B0] to-[#FFD09B]
                                              flex items-center justify-center text-white font-bold text-xs shrink-0"
                              >
                                {(v.name || "?").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-700 truncate">
                                  {v.name}
                                </p>
                                <p className="text-xs text-gray-400 truncate">
                                  {v.email}
                                </p>
                              </div>
                              {v.isBlocked && (
                                <span className="text-[10px] bg-red-100 text-red-500 px-1.5 py-0.5 rounded-full shrink-0">
                                  Blocked
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Adopters */}
                      {searchResults.adopters?.length > 0 && (
                        <div>
                          <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Adopters ({searchResults.adopters.length})
                          </p>
                          {searchResults.adopters.map((a) => (
                            <button
                              key={a._id || a.applicationId}
                              onClick={() => handleSearchNav("adopters")}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-pink-50 text-left transition-colors"
                            >
                              <div
                                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FFD09B] to-[#FFB0B0]
                                              flex items-center justify-center text-white font-bold text-xs shrink-0"
                              >
                                {(a.adopterId?.name || a.fullName || "?")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-700 truncate">
                                  {a.adopterId?.name || a.fullName || "Unknown"}
                                </p>
                                <p className="text-xs text-gray-400 truncate capitalize">
                                  {a.reportId?.animalType || "Animal"}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Footer hint */}
                      <div className="px-4 py-2.5 border-t border-gray-50">
                        <p className="text-xs text-gray-400 text-center">
                          {totalSearchResults} result
                          {totalSearchResults !== 1 ? "s" : ""} — click to
                          navigate to section
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={refetch}
              className="bg-white p-2.5 rounded-xl shadow-sm border border-pink-100
                         text-gray-500 hover:text-pink-500 transition text-xs font-semibold hidden sm:block"
            >
              ↻
            </button>

            {/* ── Bell ─────────────────────────────────────────────── */}
            <button
              onClick={() => setShowNotifPanel((p) => !p)}
              className="relative bg-white p-2.5 rounded-xl shadow-sm border border-pink-100
                         text-gray-500 hover:text-pink-500 transition"
            >
              <PiBellFill size={18} />
              {notifCount > 0 && (
                <span
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-pink-500 rounded-full
                                 flex items-center justify-center text-white text-[9px] font-extrabold"
                >
                  {notifCount > 9 ? "9+" : notifCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            className="mx-4 sm:mx-7 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl
                          text-red-600 text-sm flex justify-between items-center"
          >
            <span>⚠️ {error}</span>
            <button
              onClick={refetch}
              className="text-red-500 font-semibold hover:underline ml-3"
            >
              Retry
            </button>
          </div>
        )}

        {/* Animals spotlight banner */}
        {chartSpotlight && activeTab === "overview" && (
          <div
            className="mx-4 sm:mx-7 mt-4 p-3 bg-pink-50 border border-pink-200 rounded-xl
                          text-pink-700 text-sm flex items-center justify-between"
          >
            <span>
              🐾 Spotlighting <strong>Animal Categories</strong> chart
            </span>
            <button
              onClick={() => {
                setChartSpotlight(false);
                doSpotlight(false);
              }}
              className="text-pink-500 font-bold ml-3 hover:text-pink-700"
            >
              ✕
            </button>
          </div>
        )}

        {/* Tab bar */}
        <div className="px-4 sm:px-7 pt-5 pb-0 flex gap-2 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => handleTabClick(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition
                ${
                  activeTab === t.key
                    ? "bg-pink-500 text-white shadow-sm"
                    : "bg-white text-gray-500 hover:bg-pink-50 border border-gray-200"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Content ──────────────────────────────────────────────── */}
        <div
          className="px-4 sm:px-7 py-5"
          onClick={() => {
            if (searchOpen) setSearchOpen(false);
          }}
        >
          {activeTab === "overview" && (
            <>
              <AdminStatCards stats={stats} loading={loading} />
              <div
                ref={chartWrapRef}
                className="transition-transform duration-300 rounded-2xl"
              >
                <AdminCharts
                  chartData={chartData}
                  animalBreakdown={animalBreakdown}
                  loading={loading}
                  spotlightDoughnut={chartSpotlight}
                />
              </div>
              <div
                ref={adoptionsSectRef}
                className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-0"
              >
                <AdminRecentAdoptions
                  data={recentAdoptions}
                  loading={loading}
                />
                <AdminActivityFeed data={activityFeed} loading={loading} />
              </div>
            </>
          )}
          {activeTab === "reports" && <AdminAllReports />}
          {activeTab === "volunteers" && <AdminVolunteers />}
          {activeTab === "adopters" && <AdminAdopters />}
          {activeTab === "chats" && <AdminChatMonitor />}
          {activeTab === "settings" && <AdminSettings />}
        </div>
      </main>
    </div>
  );
}
