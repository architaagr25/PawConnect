import React, { useEffect, useState } from "react";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";
import MyCaseReportModal from "../components/MyCaseReportModal";

export default function VolunteerDashboard() {
  const [allReports, setAllReports] = useState([]);
  const [activeTab, setActiveTab] = useState("available"); // available | my | completed
  const [selected, setSelected] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // 🔹 Fetch ALL reports once
  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/reports/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setAllReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Volunteer fetch error", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // 🔹 FILTER LOGIC
  const availableReports = allReports.filter((r) => r.status === "Pending");

  const myCases = allReports.filter(
    (r) =>
      r.status === "Assigned" &&
      (r.leadVolunteer === user.id || r.supportVolunteers?.includes(user.id)),
  );

  const completedCases = allReports.filter(
    (r) =>
      r.status === "Rescued" &&
      (r.leadVolunteer === user.id || r.supportVolunteers?.includes(user.id)),
  );

  const getVisibleReports = () => {
    if (activeTab === "available") return availableReports;
    if (activeTab === "my") return myCases;
    if (activeTab === "completed") return completedCases;
    return [];
  };

  const visibleReports = getVisibleReports();

  return (

    <div className="min-h-screen w-full bg-[#FFF6F6] p-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-extrabold text-[#a54403] mb-4">
          Volunteer Dashboard 🐾
        </h2>

        {/* TABS */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab("available")}
            className={`px-4 py-2 rounded-lg ${activeTab === "available" ? "bg-orange-600 text-white" : "bg-white"
              }`}
          >
            Available
          </button>

          <button
            onClick={() => setActiveTab("my")}
            className={`px-4 py-2 rounded-lg ${activeTab === "my" ? "bg-orange-600 text-white" : "bg-white"
              }`}
          >
            My Cases
          </button>

          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-lg ${activeTab === "completed" ? "bg-orange-600 text-white" : "bg-white"
              }`}
          >
            Completed
          </button>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReports.length === 0 ? (
            <p className="text-gray-500">No reports here.</p>
          ) : (
            visibleReports.map((r) => (
              <div
                key={r.id}
                onClick={() => setSelected(r)}
                className="rounded-xl overflow-hidden shadow cursor-pointer bg-white"
              >
                <img
                  src={r.imageUrl}
                  className="h-52 w-full object-cover"
                  alt=""
                />

                <div className="p-4">
                  <p className="font-semibold capitalize">{r.animalType}</p>
                  <p className="text-xs text-gray-500">{r.location?.address}</p>
                  <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-gray-100">
                    {r.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* MODAL */}
        {selected && (
          <>
            {activeTab === "my" ? (
              <MyCaseReportModal
                report={selected}
                onClose={() => {
                  setSelected(null);
                  fetchReports();
                }}
              />
            ) : (
              <VolunteerReportDetailsModal
                report={selected}
                onClose={() => {
                  setSelected(null);
                  fetchReports();
                }}
              />
            )}
          </>
        )}

      </div>
    </div>
  );
}
