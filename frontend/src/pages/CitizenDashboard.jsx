import React, { useEffect, useState } from "react";
import { getReportsByCitizen } from "../api/reportAPI";
import SpotStrayModal from "../components/SpotStrayModal";
import ReportCard from "../components/ReportCard";
import ReportTimelineModal from "../components/ReportTimelineModal";

const CitizenDashboard = () => {
  const [reports, setReports] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const userId = "6728a1fbc001a2"; // Replace with logged-in user ID

  const fetchReports = async () => {
    const data = await getReportsByCitizen(userId);
    setReports(data);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <section className="min-h-screen bg-[#FFF7E0] py-10 px-6">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-extrabold text-[#4A2C00]">Citizen Dashboard</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#4A2C00] text-white px-6 py-3 rounded-full hover:scale-105 transition-transform"
        >
          🐾 Spot a Stray
        </button>
      </div>

      {/* Reports */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
        {reports.map((r) => (
          <ReportCard key={r._id} report={r} onViewTimeline={(rep) => {
            setSelectedReport(rep);
            setShowTimeline(true);
          }} />
        ))}
      </div>

      {/* Modals */}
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
