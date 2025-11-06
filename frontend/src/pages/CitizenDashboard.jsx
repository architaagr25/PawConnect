import React, { useEffect, useState } from "react";
import { getReportsByCitizen } from "../api/ReportAPI";
import SpotStrayModal from "../components/SpotStrayModal";
import ReportCard from "../components/ReportCard";
import ReportTimelineModal from "../components/ReportTimelineModal";

const CitizenDashboard = () => {
  const [reports, setReports] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [role, setRole] = useState("Citizen"); // 👈 track current role

  const userId = "6728a1fbc001a2"; // Replace with logged-in user ID

  const fetchReports = async () => {
    const data = await getReportsByCitizen(userId);
    setReports(data);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Handle role switch
  const handleRoleSwitch = () => {
    if (role === "Citizen") {
      setRole("Volunteer"); // 👈 Example: toggling between Citizen and Volunteer
      // navigate("/volunteer-dashboard"); // You can enable navigation later if routes exist
    } else {
      setRole("Citizen");
      // navigate("/citizen-dashboard");
    }
  };

  return (
    <section className="min-h-screen bg-[#FFF7E0]">
      {/* ================= Navbar ================= */}
      <nav className="bg-[#4A2C00] text-white py-4 px-6 flex justify-between items-center shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">🐾 PawTrack</h1>

        <div className="flex items-center gap-4">
          <span className="text-sm bg-[#7C5011] px-3 py-1 rounded-full">
            Role: {role}
          </span>
          <button
            onClick={handleRoleSwitch}
            className="bg-white text-[#4A2C00] px-4 py-2 rounded-full font-semibold hover:bg-[#f5e4c3] transition"
          >
            Switch Role
          </button>
        </div>
      </nav>

      {/* ================= Dashboard Content ================= */}
      <div className="py-10 px-6">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#4A2C00]">
            {role} Dashboard
          </h2>
          <button
            onClick={() => setShowModal(true)}
            className="bg-[#4A2C00] text-white px-6 py-3 rounded-full hover:scale-105 transition-transform"
          >
            🐾 Spot a Stray
          </button>
        </div>

        {/* Reports Section */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {reports.map((r) => (
            <ReportCard
              key={r._id}
              report={r}
              onViewTimeline={(rep) => {
                setSelectedReport(rep);
                setShowTimeline(true);
              }}
            />
          ))}
        </div>
      </div>

      {/* ================= Modals ================= */}
      <SpotStrayModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        userId={userId}
        refreshReports={fetchReports}
      />

      <ReportTimelineModal
        isOpen={showTimeline}
        report={selectedReport}
        onClose={() => setShowTimeline(false)}
      />
    </section>
  );
};

export default CitizenDashboard;
