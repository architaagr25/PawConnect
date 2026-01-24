// src/pages/CitizenDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SpotStrayModal from "../components/SpotStrayModal";
import { logout } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import ReportDetailsModal from "../components/ReportDetailsModal";
import { createPortal } from "react-dom";

// ICONS (cute pastel icons)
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
      }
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

  /** Fetch Reports */
  const fetchReports = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/reports/my", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    // Ensure we ALWAYS store an ARRAY
    const fixed = Array.isArray(data) ? data : data.reports || [];

    setReports(fixed);
  } catch (err) {
    console.error("Failed to fetch reports", err);
    setReports([]); // avoid undefined crashes
  }
};


  useEffect(() => {
    fetchReports();
  }, []);

  /** Stats */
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
      label: "Pending Reports",
      value: reports.filter((r) => r.status === "Pending").length,
      icon: statIcons.pending,
    },
  ];

  /** GSAP Entry Animation */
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
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FFF6F6] p-4 sm:p-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 dashboard-section gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#352417]">
          Citizen Dashboard
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleLogout}
            className="text-sm font-semibold text-gray-600 hover:text-black transition"
          >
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

      {/* STATS GRID */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10 dashboard-section">
        {stats.map((stat, i) => (
          <div
            key={i}
            ref={(el) => (cardRef.current[i] = el)}
            onMouseEnter={() =>
              gsap.to(cardRef.current[i], { y: -8, duration: 0.2 })
            }
            onMouseLeave={() =>
              gsap.to(cardRef.current[i], { y: 0, duration: 0.2 })
            }
            className="bg-white rounded-xl shadow p-6 text-center hover:shadow-xl transition border border-[#FFE3E3]"
          >
            <p className="text-4xl mb-1">{stat.icon}</p>
            <h3 className="text-lg font-semibold text-gray-700">{stat.label}</h3>
            <AnimatedNumber value={stat.value} />
          </div>
        ))}
      </section>

      {/* REPORTS LIST */}
      <section className="bg-white rounded-xl shadow p-6 dashboard-section">
        <h2 className="text-xl font-bold mb-4">My Reports</h2>

        <div className="grid gap-4">
          {reports.length === 0 ? (
            <p className="text-gray-500 text-sm">No reports yet.</p>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                onClick={() => setSelectedReport(r)}
                className="flex justify-between items-center border rounded-lg p-4 hover:bg-[#FFF4F4] hover:border-[#FFB0B0] transition cursor-pointer"
              >
                <div>
                  <p className="font-semibold text-[#352417]">
                    {r.location?.address || "Unknown location"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>

                  {/* ANIMAL TYPE */}
                  {r.animalType && (
                    <p className="mt-1 inline-block bg-[#FFEAEA] text-[#A44] px-3 py-1 rounded-full text-xs font-semibold">
                      {r.animalType}
                    </p>
                  )}
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    r.status === "Rescued"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Spot Stray Modal */}
      {openModal && (
        <SpotStrayModal
          onClose={() => {
            setOpenModal(false);
            fetchReports();
          }}
        />
      )}

      {/* Report Details Modal */}
      {selectedReport &&
        createPortal(
          <ReportDetailsModal
            isOpen={!!selectedReport}
            report={selectedReport}
            onClose={() => setSelectedReport(null)}
          />,
          document.body
        )}
    </div>
  );
};

export default CitizenDashboard;
