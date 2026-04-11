// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useRef, useCallback, useEffect } from "react";
import { gsap } from "gsap";
import { FiSearch } from "react-icons/fi";
import { PiBellFill } from "react-icons/pi";

import AdminSidebar         from "../components/admin/AdminSidebar";
import AdminStatCards       from "../components/admin/AdminStatCards";
import AdminCharts          from "../components/admin/AdminCharts";
import AdminRecentAdoptions from "../components/admin/AdminRecentAdoptions";
import AdminActivityFeed    from "../components/admin/AdminActivityFeed";
import AdminAllReports      from "../components/admin/AdminAllReports";
import AdminVolunteers      from "../components/admin/AdminVolunteers";
import AdminAdopters        from "../components/admin/AdminAdopters";
import AdminChatMonitor     from "../components/admin/AdminChatMonitor";
import AdminSettings        from "../components/admin/AdminSettings";
import { useAdminData }     from "../hooks/useAdminData";

/* ── Tab definitions ──────────────────────────────────────────── */
const TABS = [
  { key: "overview",   label: "📊 Overview"     },
  { key: "reports",    label: "🐾 All Reports"   },
  { key: "volunteers", label: "🤝 Volunteers"    },
  { key: "adopters",   label: "❤️ Adopters"     },
  { key: "chats",      label: "💬 Chat Monitor"  },
  { key: "settings",   label: "⚙️ Settings"      },
];

/* ── Sidebar nav index → action ───────────────────────────────── */
// dest values match AdminSidebar NAV_ITEMS dest field
const DEST_TO_TAB = {
  overview:   "overview",
  animals:    "overview",   // stays on overview, but spotlights chart
  adoptions:  "overview",   // stays on overview, scrolls to adoptions section
  volunteers: "volunteers",
  adopters:   "adopters",
  chats:      "chats",
  reports:    "reports",
  settings:   "settings",
};

export default function AdminDashboard() {
  const [collapsed,       setCollapsed]       = useState(false);
  const [activeNav,       setActiveNav]       = useState(0);
  const [activeTab,       setActiveTab]       = useState("overview");
  const [chartSpotlight,  setChartSpotlight]  = useState(false); // Animals spotlight

  const mainRef          = useRef(null);   // scrollable main container
  const adoptionsSectRef = useRef(null);   // ref for recent-adoptions section
  const chartWrapRef     = useRef(null);   // ref for the charts section

  const {
    stats, recentAdoptions, activityFeed,
    chartData, animalBreakdown,
    loading, error, refetch,
  } = useAdminData();

  /* ── Spotlight animation for Animals ────────────────────────── */
  const doSpotlight = useCallback((on) => {
    if (!chartWrapRef.current) return;

    if (on) {
      // Scroll to charts section first
      chartWrapRef.current.scrollIntoView({ behavior: "smooth", block: "center" });

      // Then animate the doughnut chart (last child of the grid) to the center
      gsap.to(chartWrapRef.current, {
        scale:    1.03,
        boxShadow: "0 24px 60px rgba(232,106,120,0.18)",
        duration: 0.4,
        ease:     "power2.out",
      });
    } else {
      gsap.to(chartWrapRef.current, {
        scale:    1,
        boxShadow: "none",
        duration: 0.35,
        ease:     "power2.inOut",
      });
    }
  }, []);

  useEffect(() => {
    if (activeTab === "overview") {
      doSpotlight(chartSpotlight);
    }
  }, [chartSpotlight, activeTab, doSpotlight]);

  /* ── Sidebar navigation handler ─────────────────────────────── */
  const handleNavigate = useCallback((dest, navIndex) => {
    setActiveNav(navIndex);

    const targetTab = DEST_TO_TAB[dest] || "overview";

    if (dest === "animals") {
      // Stay on overview, toggle chart spotlight
      setActiveTab("overview");
      setChartSpotlight((prev) => {
        const next = !prev;
        // Small delay so React renders the overview tab first if we switched
        setTimeout(() => doSpotlight(next), 80);
        return next;
      });
      return;
    }

    // Reset spotlight when leaving animals
    if (chartSpotlight && dest !== "animals") {
      setChartSpotlight(false);
      doSpotlight(false);
    }

    setActiveTab(targetTab);

    if (dest === "adoptions") {
      // Scroll to recent adoptions section after tab render
      setTimeout(() => {
        adoptionsSectRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else {
      // Any other navigation: scroll main back to top
      setTimeout(() => {
        mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }, 60);
    }
  }, [chartSpotlight, doSpotlight]);

  /* ── Tab bar click ───────────────────────────────────────────── */
  const handleTabClick = (key) => {
    setActiveTab(key);
    if (chartSpotlight) { setChartSpotlight(false); doSpotlight(false); }
    // sync activeNav to matching tab index
    const navMap = {
      overview: 0, reports: 6, volunteers: 3,
      adopters: 4, chats: 5, settings: 7,
    };
    if (navMap[key] !== undefined) setActiveNav(navMap[key]);
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif" }} className="flex bg-[#f7f2ef] min-h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2b8bf; border-radius: 10px; }
      `}</style>

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        activeNav={activeNav}
        onNavigate={handleNavigate}
      />

      {/* ── Main content ─────────────────────────────────────────── */}
      <main ref={mainRef} className="flex-1 overflow-auto">

        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#f7f2ef]/90 backdrop-blur-sm
                        px-4 sm:px-7 py-4 flex justify-between items-center
                        border-b border-pink-100 gap-3">
          <div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-800 leading-tight">
              Admin Dashboard
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
              {activeTab === "overview"   && "Platform overview & analytics"}
              {activeTab === "reports"    && "All rescue reports — past & present"}
              {activeTab === "volunteers" && "Volunteer management"}
              {activeTab === "adopters"   && "Adoption applications"}
              {activeTab === "chats"      && "Live volunteer case chats"}
              {activeTab === "settings"   && "Platform configuration"}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative hidden sm:block">
              <FiSearch className="absolute left-3 top-2.5 text-gray-400" size={15} />
              <input
                type="text"
                placeholder="Search..."
                className="py-2 pl-9 pr-4 rounded-xl bg-white shadow-sm border border-pink-100
                           text-sm w-40 sm:w-52 focus:outline-none focus:ring-2 focus:ring-pink-200"
              />
            </div>
            <button
              onClick={refetch}
              className="bg-white p-2.5 rounded-xl shadow-sm border border-pink-100
                         text-gray-500 hover:text-pink-500 transition text-xs font-semibold hidden sm:block"
            >
              ↻ Refresh
            </button>
            <button className="relative bg-white p-2.5 rounded-xl shadow-sm border border-pink-100
                               text-gray-500 hover:text-pink-500 transition">
              <PiBellFill size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full" />
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 sm:mx-7 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl
                          text-red-600 text-sm flex justify-between items-center">
            <span>⚠️ {error}</span>
            <button onClick={refetch} className="text-red-500 font-semibold hover:underline ml-3">
              Retry
            </button>
          </div>
        )}

        {/* Animals spotlight banner */}
        {chartSpotlight && activeTab === "overview" && (
          <div className="mx-4 sm:mx-7 mt-4 p-3 bg-pink-50 border border-pink-200 rounded-xl
                          text-pink-700 text-sm flex items-center justify-between">
            <span>🐾 Showing <strong>Animal Categories</strong> chart — click <strong>Animals</strong> again to collapse</span>
            <button
              onClick={() => { setChartSpotlight(false); doSpotlight(false); }}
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
                ${activeTab === t.key
                    ? "bg-pink-500 text-white shadow-sm"
                    : "bg-white text-gray-500 hover:bg-pink-50 border border-gray-200"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Content area ─────────────────────────────────────── */}
        <div className="px-4 sm:px-7 py-5">

          {/* ══ OVERVIEW ══ */}
          {activeTab === "overview" && (
            <>
              <AdminStatCards stats={stats} loading={loading} />

              {/* Charts section — wrapped in ref for spotlight + scroll target */}
              <div ref={chartWrapRef} className="transition-transform duration-300 rounded-2xl">
                <AdminCharts
                  chartData={chartData}
                  animalBreakdown={animalBreakdown}
                  loading={loading}
                  spotlightDoughnut={chartSpotlight}
                />
              </div>

              {/* Recent adoptions section — ref for scroll-to */}
              <div ref={adoptionsSectRef} className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-0">
                <AdminRecentAdoptions data={recentAdoptions} loading={loading} />
                <AdminActivityFeed    data={activityFeed}    loading={loading} />
              </div>
            </>
          )}

          {activeTab === "reports"    && <AdminAllReports />}
          {activeTab === "volunteers" && <AdminVolunteers />}
          {activeTab === "adopters"   && <AdminAdopters />}
          {activeTab === "chats"      && <AdminChatMonitor />}
          {activeTab === "settings"   && <AdminSettings />}
        </div>
      </main>
    </div>
  );
}