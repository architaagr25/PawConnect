// src/pages/CitizenDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SpotStrayModal from "../components/SpotStrayModal";
import { logout } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import ReportDetailsModal from "../components/ReportDetailsModal";
import { createPortal } from "react-dom";

const statIcons = {
  submitted: "🐾",
  rescued: "❤️",
  pending: "⏳",
};

const AnimatedNumber = ({ value }) => {
  const numRef = useRef(null);

  useEffect(() => {
    if (!numRef.current) return;

    gsap.fromTo(
      numRef.current,
      { innerText: 0 },
      {
        innerText: value,
        duration: 1.2,
        snap: { innerText: 1 },
        ease: "power1.out",
      },
    );
  }, [value]);

  return (
    <p ref={numRef} className="text-3xl font-bold text-[#FF7A7A] mt-2">
      0
    </p>
  );
};

const CitizenDashboard = () => {
  const containerRef = useRef(null);
  const cardRef = useRef([]);

  const [openModal, setOpenModal] = useState(false);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // 🔐 FETCH ONLY LOGGED-IN CITIZEN REPORTS
  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("http://localhost:5000/api/reports/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch citizen reports", err);
      setReports([]);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const stats = [
    {
      label: "Reports Submitted",
      value: reports.length,
      icon: statIcons.submitted,
    },
    {
      label: "Animals Rescued",
      value: reports.filter((r) => r.status === "Rescued").length,
      icon: statIcons.rescued,
    },
    {
      label: "Active Reports",
      value: reports.filter((r) => r.status !== "Rescued").length,
      icon: statIcons.pending,
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".dashboard-section",
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.14,
          duration: 0.7,
          ease: "power2.out",
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FFF6F6] p-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 dashboard-section">
        <h1 className="text-4xl font-bold text-[#352417]">Citizen Dashboard</h1>

        <div className="flex gap-4">
          <button onClick={handleLogout} className="text-sm font-semibold">
            Logout
          </button>

          <button
            onClick={() => setOpenModal(true)}
            className="bg-[#FFB0B0] px-5 py-2 rounded-lg font-semibold hover:scale-105 transition"
          >
            + Spot a Stray
          </button>
        </div>
      </div>

      {/* STATS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 dashboard-section">
        {stats.map((stat, i) => (
          <div
            key={i}
            ref={(el) => (cardRef.current[i] = el)}
            className="bg-white rounded-xl shadow p-6 text-center border"
          >
            <p className="text-4xl">{stat.icon}</p>
            <h3 className="font-semibold">{stat.label}</h3>
            <AnimatedNumber value={stat.value} />
          </div>
        ))}
      </section>

      {/* REPORTS */}
      <section className="bg-white rounded-xl shadow p-6 dashboard-section">
        <h2 className="text-xl font-bold mb-4">My Reports</h2>

        {reports.length === 0 ? (
          <p className="text-gray-500">No reports yet.</p>
        ) : (
          reports.map((r) => (
            <div
              key={r._id}
              onClick={() => setSelectedReport(r)}
              className="flex justify-between items-center border rounded-lg p-4 mb-3 cursor-pointer hover:bg-[#FFF4F4]"
            >
              <div>
                <p className="font-semibold">
                  {r.location?.address || "Unknown location"}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(r.createdAt).toLocaleString()}
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  r.status === "Rescued"
                    ? "bg-green-100 text-green-700"
                    : r.status === "Assigned"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                }
`}
              >
                {r.status}
              </span>
            </div>
          ))
        )}
      </section>

      {openModal && (
        <SpotStrayModal
          onClose={() => {
            setOpenModal(false);
            fetchReports(); // 🔄 refresh after submit
          }}
        />
      )}

      {selectedReport &&
        createPortal(
          <ReportDetailsModal
            report={selectedReport}
            onClose={() => {
              setSelectedReport(null);
              fetchReports(); // 🔄 refresh after updates
            }}
          />,
          document.body,
        )}
        {/* Fixed Footer */}
<footer
  className="
    fixed bottom-0 left-0 w-full
    bg-orange-200/40 backdrop-blur-md
    h-16 flex items-center
    shadow-[0_-2px_8px_rgba(0,0,0,0.1)]
    border-t border-orange-300
    z-10
  "
>
  <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center text-gray-800">

    {/* Left */}
    <div className="font-bold text-lg">PawConnect</div>

    {/* Center */}
    <div className="text-sm text-center hidden sm:block">
      Helping animals find their forever homes since 2025
    </div>

    {/* Right */}
    <div className="flex gap-4 text-sm cursor-pointer">
      <span className="hover:text-gray-900">Privacy</span>
      <span className="hover:text-gray-900">Terms</span>
      <span className=" hover:text-gray-900">Contact</span>
    </div>

  </div>
</footer>
    </div>
  );
};

export default CitizenDashboard;
