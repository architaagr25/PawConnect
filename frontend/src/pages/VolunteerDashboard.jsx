import React, { useEffect, useState } from "react";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";
import MyCaseReportModal from "../components/MyCaseReportModal";
import CompletedCaseReportModal from "../components/CompletedCaseReportModal";

export default function VolunteerDashboard() {
  const [allReports, setAllReports] = useState([]);
  const [myCases, setMyCases] = useState([]);
  const [activeTab, setActiveTab] = useState("available");
  const [selected, setSelected] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/reports/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAllReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Volunteer fetch error", err);
    }
  };

  const fetchMyCases = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/volunteer/my-cases", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMyCases(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("My cases fetch error", err);
    }
  };

  useEffect(() => {
    fetchReports();
    fetchMyCases();
  }, []);

  const availableReports = allReports.filter((r) => {
    if (!r) return false;
    if (r.status === "Rescued") return false;
    const leadId =
      typeof r.leadVolunteer === "object"
        ? r.leadVolunteer?._id
        : r.leadVolunteer;
    if (leadId === user.id) return false;
    const isSupport = r.supportVolunteers?.some((v) => {
      const supportId = typeof v === "object" ? v._id : v;
      return supportId === user.id;
    });
    if (isSupport) return false;
    if (r.supportVolunteers?.length >= (r.maxSupportVolunteers || 5))
      return false;
    return true;
  });

  const assignedCases = myCases.filter((r) => r.status === "Assigned");
  const completedCases = myCases.filter((r) => r.status === "Rescued");

  const getVisibleReports = () => {
    if (activeTab === "available") return availableReports;
    if (activeTab === "my") return assignedCases;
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
            className={`px-4 py-2 rounded-lg ${
              activeTab === "available"
                ? "bg-orange-600 text-white"
                : "bg-white"
            }`}
          >
            Available
          </button>
          <button
            onClick={() => setActiveTab("my")}
            className={`px-4 py-2 rounded-lg ${
              activeTab === "my" ? "bg-orange-600 text-white" : "bg-white"
            }`}
          >
            My Cases
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-lg ${
              activeTab === "completed"
                ? "bg-orange-600 text-white"
                : "bg-white"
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
                key={r._id}
                className="rounded-xl overflow-hidden shadow bg-white"
              >
                <img
                  src={r.imageUrl}
                  className="h-52 w-full object-cover cursor-pointer"
                  alt=""
                  onClick={() => setSelected(r)}
                />

                <div className="p-4">
                  <p className="font-semibold capitalize">{r.animalType}</p>
                  <p className="text-xs text-gray-500">{r.location?.address}</p>

                  <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-gray-100">
                    {r.status}
                  </span>

                  {/* ── My Cases: View + Chat buttons ── */}
                  {activeTab === "my" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => setSelected({ ...r, openChat: false })}
                        className="flex-1 py-2 bg-gray-200 rounded-lg text-sm"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setSelected({ ...r, openChat: true })}
                        className="flex-1 py-2 bg-orange-600 text-white rounded-lg text-sm"
                      >
                        Chat
                      </button>
                    </div>
                  )}

                  {/* ── Completed: View + Chat buttons (same pattern) ── */}
                  {activeTab === "completed" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() =>
                          setSelected({ ...r, openAdoptionChat: false })
                        }
                        className="flex-1 py-2 bg-gray-200 rounded-lg text-sm"
                      >
                        View
                      </button>
                      {/* Only show Chat button if the animal was put for adoption */}
                      {r.finalOutcome === "Put for Adoption" && (
                        <button
                          onClick={() =>
                            setSelected({ ...r, openAdoptionChat: true })
                          }
                          className="flex-1 py-2 bg-orange-600 text-white rounded-lg text-sm"
                        >
                          💬 Chat
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* MODALS */}
        {selected && (
          <>
            {activeTab === "my" && (
              <MyCaseReportModal
                report={selected}
                openChatInitially={selected?.openChat}
                onUpdate={(updatedReport) => {
                  setMyCases((prev) =>
                    prev.map((r) =>
                      r._id === updatedReport._id ? updatedReport : r,
                    ),
                  );
                  setSelected(updatedReport);
                }}
                onClose={() => {
                  setSelected(null);
                  fetchReports();
                  fetchMyCases();
                }}
              />
            )}

            {activeTab === "available" && (
              <VolunteerReportDetailsModal
                report={selected}
                onSuccess={() => {
                  fetchReports();
                  fetchMyCases();
                  setSelected(null);
                }}
                onClose={() => setSelected(null)}
              />
            )}

            {activeTab === "completed" && (
              <CompletedCaseReportModal
                report={selected}
                openAdoptionChatInitially={selected?.openAdoptionChat}
                onClose={() => setSelected(null)}
              />
            )}
          </>
        )}
      </div>

      {/* Fixed Footer */}
      <footer className="fixed bottom-0 left-0 w-full bg-orange-200/40 backdrop-blur-md h-16 flex items-center shadow-[0_-2px_8px_rgba(0,0,0,0.1)] border-t border-orange-300 z-10">
        <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center text-gray-800">
          <div className="font-bold text-lg">PawConnect</div>
          <div className="text-sm text-center hidden sm:block">
            Helping animals find their forever homes since 2025
          </div>
          <div className="flex gap-4 text-sm cursor-pointer">
            <span className="hover:text-gray-900">Privacy</span>
            <span className="hover:text-gray-900">Terms</span>
            <span className="hover:text-gray-900">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
