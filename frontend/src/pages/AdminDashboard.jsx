// frontend/src/pages/AdminDashboard.jsx
import React, { useState } from "react";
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
import { useAdminData }     from "../hooks/useAdminData";

const TABS = [
  { key: "overview",   label: "📊 Overview"    },
  { key: "reports",    label: "🐾 All Reports"  },
  { key: "volunteers", label: "🤝 Volunteers"   },
  { key: "adopters",   label: "❤️ Adopters"    },
];

export default function AdminDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");

  const {
    stats, recentAdoptions, activityFeed,
    chartData, animalBreakdown,
    loading, error, refetch,
  } = useAdminData();

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif" }} className="flex bg-[#f7f2ef] min-h-screen">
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
        setActiveNav={setActiveNav}
      />

      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#f7f2ef]/90 backdrop-blur-sm
                        px-4 sm:px-7 py-4 flex justify-between items-center
                        border-b border-pink-100 gap-3">
          <div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-800 leading-tight">
              Admin Dashboard
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
              Welcome back — here's what's happening today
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

        {/* Tab bar */}
        <div className="px-4 sm:px-7 pt-5 pb-0 flex gap-2 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition
                ${activeTab === t.key
                    ? "bg-pink-500 text-white shadow-sm"
                    : "bg-white text-gray-500 hover:bg-pink-50 border border-gray-200"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="px-4 sm:px-7 py-5">
          {activeTab === "overview" && (
            <>
              <AdminStatCards stats={stats} loading={loading} />
              <AdminCharts chartData={chartData} animalBreakdown={animalBreakdown} loading={loading} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <AdminRecentAdoptions data={recentAdoptions} loading={loading} />
                <AdminActivityFeed    data={activityFeed}    loading={loading} />
              </div>
            </>
          )}
          {activeTab === "reports"    && <AdminAllReports />}
          {activeTab === "volunteers" && <AdminVolunteers />}
          {activeTab === "adopters"   && <AdminAdopters />}
        </div>
      </main>
    </div>
  );
}