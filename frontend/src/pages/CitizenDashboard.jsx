import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SpotStrayModal from "../components/SpotStrayModal";
import { logout } from "../utils/auth";
import { useNavigate } from "react-router-dom";

/* ---------- Animated Number ---------- */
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
    <p ref={numRef} className="text-3xl font-bold text-[#FF7A7A] mt-3">
      0
    </p>
  );
};

/* ---------- Main Dashboard ---------- */
const CitizenDashboard = () => {
  const containerRef = useRef(null);
  const cardRef = useRef([]);
  const [openModal, setOpenModal] = useState(false);
  const [reports, setReports] = useState([]);

  const navigate = useNavigate();

  /* ---------- Logout ---------- */
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  /* ---------- Fetch Reports ---------- */
  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/reports/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  /* ---------- Stats ---------- */
  const stats = [
    { label: "Reports Submitted", value: reports.length },
    {
      label: "Animals Rescued",
      value: reports.filter((r) => r.status === "Rescued").length,
    },
    {
      label: "Pending Reports",
      value: reports.filter((r) => r.status === "Pending").length,
    },
  ];

  /* ---------- GSAP Entry Animation ---------- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".dashboard-section",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          duration: 0.6,
          ease: "power2.out",
          clearProps: "all",
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FFF6F6] p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-10 dashboard-section">
        <h1 className="text-3xl font-bold text-[#352417]">Citizen Dashboard</h1>

        <div className="flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="text-sm font-semibold text-gray-600 hover:text-black"
          >
            Logout
          </button>

          <button
            onClick={() => setOpenModal(true)}
            className="bg-[#FFB0B0] px-6 py-2 rounded-lg font-semibold hover:scale-105 transition"
          >
            + Spot a Stray
          </button>
        </div>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 dashboard-section">
        {stats.map((stat, i) => (
          <div
            key={i}
            ref={(el) => (cardRef.current[i] = el)}
            onMouseEnter={() =>
              gsap.to(cardRef.current[i], { y: -6, duration: 0.2 })
            }
            onMouseLeave={() =>
              gsap.to(cardRef.current[i], { y: 0, duration: 0.2 })
            }
            className="bg-white rounded-xl shadow p-6 text-center"
          >
            <h3 className="text-lg font-semibold text-gray-700">
              {stat.label}
            </h3>
            <AnimatedNumber value={stat.value} />
          </div>
        ))}
      </section>

      {/* Reports */}
      <section className="bg-white rounded-xl shadow p-6 dashboard-section">
        <h2 className="text-xl font-bold mb-4">My Reports</h2>

        <div className="grid gap-4">
          {reports.length === 0 && (
            <p className="text-gray-500 text-sm">No reports yet.</p>
          )}

          {reports.map((r) => (
            <div
              key={r._id}
              className="flex justify-between items-center border rounded-lg p-4 hover:bg-gray-50 transition"
            >
              <div>
                <p className="font-semibold">
                  {r.location?.area || "Unknown location"}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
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
          ))}
        </div>
      </section>

      {/* Spot Stray Modal */}
      {openModal && (
        <SpotStrayModal
          onClose={() => {
            setOpenModal(false);
            fetchReports(); // refresh after submit
          }}
        />
      )}
    </div>
  );
};

export default CitizenDashboard;
