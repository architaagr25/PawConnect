import React, { useState, useEffect, useRef } from "react";
import {
  PiPawPrintFill,
  PiChatsFill,
  PiUsersFill,
  PiGearFill,
  PiHouseFill,
  PiDogFill,
  PiHeartFill,
  PiNotepadFill,
  PiBellFill,
  PiChartBarFill,
  PiClipboardTextFill,
} from "react-icons/pi";
import { FiSearch, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { gsap } from "gsap";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
);

// ─── NAV ITEMS ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { icon: <PiHouseFill size={20} />, label: "Dashboard", active: true },
  { icon: <PiDogFill size={20} />, label: "Animals" },
  { icon: <PiHeartFill size={20} />, label: "Adoptions" },
  { icon: <PiUsersFill size={20} />, label: "Volunteers" },
  { icon: <PiUsersFill size={20} />, label: "Adopters" },
  { icon: <PiChatsFill size={20} />, label: "Chat Monitor" },
  { icon: <PiChartBarFill size={20} />, label: "Reports" },
  { icon: <PiGearFill size={20} />, label: "Settings" },
];

// ─── STAT CARDS DATA ──────────────────────────────────────────────────────────
const STATS = [
  {
    title: "Total Animals",
    value: 87,
    change: "+12% vs last month",
    positive: true,
    icon: <PiDogFill size={22} />,
    accent: "#e86a78",
  },
  {
    title: "Adoption Requests",
    value: 34,
    change: "+8% vs last month",
    positive: true,
    icon: <PiPawPrintFill size={22} />,
    accent: "#f0a45c",
  },
  {
    title: "Approved",
    value: 22,
    change: "+15% vs last month",
    positive: true,
    icon: <PiHeartFill size={22} />,
    accent: "#72c472",
  },
  {
    title: "Pending Review",
    value: 8,
    change: "Awaiting action",
    positive: false,
    icon: <PiNotepadFill size={22} />,
    accent: "#f0d45c",
  },
  {
    title: "Volunteers",
    value: 16,
    change: "+5% vs last month",
    positive: true,
    icon: <PiUsersFill size={22} />,
    accent: "#7aaddc",
  },
  {
    title: "Live Chats",
    value: 3,
    change: "Active conversations",
    positive: true,
    icon: <PiChatsFill size={22} />,
    accent: "#b87ad4",
  },
];

// ─── RECENT ADOPTIONS TABLE ───────────────────────────────────────────────────
const RECENT_ADOPTIONS = [
  { id: "#A-1041", animal: "Bella (Labrador)", adopter: "Priya Sharma", volunteer: "Ravi K.", status: "Approved", date: "Apr 8, 2026" },
  { id: "#A-1040", animal: "Whiskers (Cat)", adopter: "Ananya Gupta", volunteer: "Meera S.", status: "Pending", date: "Apr 7, 2026" },
  { id: "#A-1039", animal: "Coco (Rabbit)", adopter: "Karan Mehta", volunteer: "Arjun T.", status: "Approved", date: "Apr 6, 2026" },
  { id: "#A-1038", animal: "Max (Beagle)", adopter: "Rohan Verma", volunteer: "Nisha P.", status: "Under Review", date: "Apr 5, 2026" },
  { id: "#A-1037", animal: "Luna (Persian)", adopter: "Divya Nair", volunteer: "Siddharth R.", status: "Approved", date: "Apr 4, 2026" },
];

// ─── ACTIVITY FEED ────────────────────────────────────────────────────────────
const ACTIVITY = [
  { icon: <PiHeartFill size={14} />, color: "#72c472", text: "Bella was adopted by Priya Sharma", time: "2h ago" },
  { icon: <PiDogFill size={14} />, color: "#e86a78", text: "New animal 'Bruno' added by Ravi K.", time: "4h ago" },
  { icon: <PiChatsFill size={14} />, color: "#7aaddc", text: "Chat started between Meera & Ananya", time: "5h ago" },
  { icon: <PiPawPrintFill size={14} />, color: "#f0a45c", text: "Adoption request #1040 submitted", time: "6h ago" },
  { icon: <PiUsersFill size={14} />, color: "#b87ad4", text: "Volunteer Arjun T. assigned to case", time: "8h ago" },
  { icon: <PiNotepadFill size={14} />, color: "#f0d45c", text: "Report #R-88 flagged for review", time: "1d ago" },
];

// ─── CHART DATA ───────────────────────────────────────────────────────────────
const monthlyData = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  datasets: [
    {
      label: "Adoptions",
      data: [12, 19, 15, 25, 30, 27, 32, 29, 35, 33, 40, 44],
      borderColor: "#e86a78",
      backgroundColor: "rgba(232,106,120,0.12)",
      borderWidth: 2.5,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: "#e86a78",
      fill: true,
    },
    {
      label: "Requests",
      data: [18, 24, 20, 31, 38, 34, 40, 36, 42, 39, 48, 52],
      borderColor: "#7aaddc",
      backgroundColor: "rgba(122,173,220,0.08)",
      borderWidth: 2,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: "#7aaddc",
      fill: true,
    },
  ],
};

const pieData = {
  labels: ["Dogs 45%", "Cats 30%", "Rabbits 12%", "Birds 8%", "Others 5%"],
  datasets: [
    {
      data: [45, 30, 12, 8, 5],
      backgroundColor: ["#e86a78", "#f0b85c", "#d689d1", "#9ad5e8", "#d6d6d6"],
      borderColor: "#fff",
      borderWidth: 3,
      hoverOffset: 8,
    },
  ],
};

const lineOptions = {
  responsive: true,
  plugins: {
    legend: { position: "top", labels: { font: { family: "Nunito", size: 12 }, color: "#666" } },
    tooltip: { mode: "index", intersect: false },
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: "Nunito" } } },
    y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { font: { family: "Nunito" } } },
  },
};

const doughnutOptions = {
  responsive: true,
  cutout: "60%",
  plugins: {
    legend: {
      display: true,
      position: "bottom",
      labels: {
        font: { family: "Nunito", size: 11 },
        color: "#555",
        padding: 10,
        boxWidth: 12,
      },
    },
    tooltip: { enabled: true },
  },
};

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    Approved: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    "Under Review": "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${map[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState(0);
  const sidebarRef = useRef(null);
  const cardsRef = useRef([]);
  const chartsRef = useRef(null);

  // Sidebar collapse animation
  useEffect(() => {
    gsap.to(sidebarRef.current, {
      width: collapsed ? "72px" : "220px",
      duration: 0.35,
      ease: "power2.inOut",
    });
  }, [collapsed]);

  // Staggered card entrance
  useEffect(() => {
    gsap.fromTo(
      cardsRef.current,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out", delay: 0.15 }
    );
    gsap.fromTo(
      chartsRef.current,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.55 }
    );
  }, []);

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif" }} className="flex bg-[#f7f2ef] min-h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');
        .nav-item { transition: background 0.18s, color 0.18s; }
        .nav-item:hover { background: #fde8eb; color: #d44e5e; }
        .nav-item.active { background: #fde8eb; color: #d44e5e; font-weight: 700; }
        .stat-card { transition: box-shadow 0.2s, transform 0.2s; }
        .stat-card:hover { box-shadow: 0 8px 28px rgba(232,106,120,0.13); transform: translateY(-2px); }
        .sidebar-label { white-space: nowrap; overflow: hidden; transition: opacity 0.2s; }
        ::-webkit-scrollbar { width: 5px; } 
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2b8bf; border-radius: 10px; }
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside
        ref={sidebarRef}
        className="bg-white shadow-lg flex flex-col overflow-hidden shrink-0"
        style={{ width: "220px", minHeight: "100vh" }}
      >
        {/* Logo */}
        <div className="px-4 py-5 flex items-center gap-2.5 border-b border-pink-50">
          <PiPawPrintFill className="text-pink-500 shrink-0" size={26} />
          {!collapsed && (
            <span className="sidebar-label text-lg font-extrabold text-gray-700 tracking-tight">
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
            {collapsed ? <FiChevronRight size={18} /> : <FiChevronLeft size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-col mt-3 px-2 gap-1 flex-1">
          {!collapsed && (
            <p className="sidebar-label text-[10px] font-bold uppercase text-gray-400 px-3 mb-1 tracking-widest">
              Main Menu
            </p>
          )}
          {NAV_ITEMS.map((item, i) => (
            <div
              key={i}
              onClick={() => setActiveNav(i)}
              className={`nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer ${activeNav === i ? "active" : "text-gray-500"}`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span className="sidebar-label text-sm">{item.label}</span>}
            </div>
          ))}
        </nav>

        {/* Admin profile pill */}
        {!collapsed && (
          <div className="m-3 p-3 bg-pink-50 rounded-xl flex items-center gap-2.5 border border-pink-100">
            <div className="w-8 h-8 rounded-full bg-pink-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
              A
            </div>
            <div className="sidebar-label overflow-hidden">
              <p className="text-xs font-bold text-gray-700 truncate">Admin User</p>
              <p className="text-[10px] text-gray-400 truncate">admin@pawconnect.in</p>
            </div>
          </div>
        )}
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#f7f2ef]/90 backdrop-blur-sm px-7 py-4 flex justify-between items-center border-b border-pink-100">
          <div>
            <h2 className="text-xl font-extrabold text-gray-800">Admin Dashboard</h2>
            <p className="text-xs text-gray-400 mt-0.5">Welcome back — here's what's happening today</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <FiSearch className="absolute left-3 top-2.5 text-gray-400" size={15} />
              <input
                type="text"
                placeholder="Search..."
                className="py-2 pl-9 pr-4 rounded-xl bg-white shadow-sm border border-pink-100 text-sm w-52 focus:outline-none focus:ring-2 focus:ring-pink-200"
              />
            </div>
            <button className="relative bg-white p-2.5 rounded-xl shadow-sm border border-pink-100 text-gray-500 hover:text-pink-500 transition">
              <PiBellFill size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full"></span>
            </button>
          </div>
        </div>

        <div className="px-7 py-6">
          {/* ── STAT CARDS ── */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-7">
            {STATS.map((s, i) => (
              <div
                key={i}
                ref={(el) => (cardsRef.current[i] = el)}
                className="stat-card bg-white rounded-2xl shadow-sm overflow-hidden flex"
              >
                {/* Accent bar */}
                <div className="w-1.5 shrink-0" style={{ background: s.accent }} />
                <div className="flex items-center gap-4 p-4 flex-1">
                  <div
                    className="p-3 rounded-xl shrink-0"
                    style={{ background: `${s.accent}20`, color: s.accent }}
                  >
                    {s.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">{s.title}</p>
                    <p className="text-3xl font-extrabold text-gray-800 leading-tight">{s.value}</p>
                    <p className={`text-xs mt-0.5 font-semibold ${s.positive ? "text-green-500" : "text-amber-500"}`}>
                      {s.change}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── CHARTS ROW ── */}
          <div ref={chartsRef} className="grid grid-cols-3 gap-5 mb-7">
            {/* Line Chart — wider */}
            <div className="bg-white rounded-2xl shadow-sm p-5 col-span-2">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-gray-700">Monthly Adoptions & Requests</h3>
                  <p className="text-xs text-gray-400">Full year overview · 2026</p>
                </div>
                <span className="text-xs bg-pink-50 text-pink-500 font-semibold px-3 py-1 rounded-full border border-pink-100">
                  This Year
                </span>
              </div>
              <Line data={monthlyData} options={lineOptions} />
            </div>

            {/* Doughnut */}
            <div className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
              <div className="mb-4">
                <h3 className="font-bold text-gray-700">Animal Categories</h3>
                <p className="text-xs text-gray-400">Current shelter breakdown</p>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <Doughnut data={pieData} options={doughnutOptions} />
              </div>
            </div>
          </div>

          {/* ── BOTTOM ROW: Table + Activity Feed ── */}
          <div className="grid grid-cols-3 gap-5">
            {/* Recent Adoptions Table */}
            <div className="bg-white rounded-2xl shadow-sm col-span-2 overflow-hidden">
              <div className="flex justify-between items-center px-5 py-4 border-b border-gray-50">
                <div>
                  <h3 className="font-bold text-gray-700">Recent Adoption Requests</h3>
                  <p className="text-xs text-gray-400">Last 5 submissions</p>
                </div>
                <button className="text-xs text-pink-500 font-semibold hover:underline">View All →</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#fdf8f7] text-left">
                      {["ID", "Animal", "Adopter", "Volunteer", "Status", "Date"].map((h) => (
                        <th key={h} className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_ADOPTIONS.map((row, i) => (
                      <tr
                        key={i}
                        className="border-t border-gray-50 hover:bg-pink-50/40 transition cursor-pointer"
                      >
                        <td className="px-5 py-3.5 text-xs font-mono text-gray-400">{row.id}</td>
                        <td className="px-5 py-3.5 font-semibold text-gray-700">{row.animal}</td>
                        <td className="px-5 py-3.5 text-gray-600">{row.adopter}</td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs">{row.volunteer}</td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-5 py-3.5 text-gray-400 text-xs">{row.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50">
                <h3 className="font-bold text-gray-700">Activity Feed</h3>
                <p className="text-xs text-gray-400">Latest system events</p>
              </div>
              <div className="px-4 py-3 flex flex-col gap-1">
                {ACTIVITY.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0"
                  >
                    <div
                      className="mt-0.5 p-1.5 rounded-full shrink-0"
                      style={{ background: `${a.color}20`, color: a.color }}
                    >
                      {a.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-600 leading-snug">{a.text}</p>
                      <p className="text-[10px] text-gray-300 mt-0.5 font-semibold">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;