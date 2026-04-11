// frontend/src/components/MyAdoptionRequests.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import ApplicationModal from "./ApplicationModal";
import ReportDetailsModal from "./ReportDetailsModal";
import AdoptionChatModal from "./AdoptionChatModal";

const STATUS_STYLE = {
  Pending: { bg: "bg-amber-100", text: "text-amber-700", icon: "⏳" },
  Approved: { bg: "bg-green-100", text: "text-green-700", icon: "✅" },
  Rejected: { bg: "bg-red-100", text: "text-red-600", icon: "❌" },
  "Awaiting Completion": {
    bg: "bg-blue-100",
    text: "text-blue-700",
    icon: "🤝",
  },
  Completed: { bg: "bg-emerald-100", text: "text-emerald-700", icon: "🎉" },
};

const MyAdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null); // id being confirmed

  // Modals
  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedReportIdForApp, setSelectedReportIdForApp] = useState(null);
  const [showMinimalModal, setShowMinimalModal] = useState(false);
  const [minimalReport, setMinimalReport] = useState(null);
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatApplication, setChatApplication] = useState(null);

  const token = localStorage.getItem("token");

  const loadRequests = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/adoption/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests(res.data);
    } catch (err) {
      console.error("Failed to load adoption requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // Adopter confirms receipt → marks completion
  const handleAdopterConfirm = async (appId) => {
    if (
      !window.confirm(
        "Confirm that you have received the animal? This will mark the adoption as complete.",
      )
    )
      return;
    setConfirming(appId);
    try {
      const res = await fetch(
        `http://localhost:5000/api/adoption/${appId}/adopter-confirm`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        await loadRequests();
      } else {
        const d = await res.json();
        alert(d.message || "Failed to confirm");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setConfirming(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">
          Loading your applications…
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          My Adoption Requests
        </h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-semibold text-gray-600">
            No adoption requests yet
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Browse animals above and apply to adopt one!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-1">
        My Adoption Requests
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        Track the progress of your adoption applications
      </p>

      <div className="grid gap-4">
        {requests.map((app) => {
          const report = app.reportId;
          const hasVolunteer = !!report?.leadVolunteer;
          const st = STATUS_STYLE[app.status] || STATUS_STYLE.Pending;
          const isAwaiting = app.status === "Awaiting Completion";
          const isCompleted = app.status === "Completed";

          return (
            <div
              key={app._id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all
                ${
                  isAwaiting
                    ? "border-blue-300 ring-2 ring-blue-100"
                    : isCompleted
                      ? "border-emerald-300"
                      : "border-gray-100"
                }`}
            >
              <div className="flex flex-col sm:flex-row gap-0">
                {/* Image */}
                <div className="sm:w-28 sm:h-28 h-40 shrink-0">
                  <img
                    src={report?.imageUrl || "/placeholder.jpg"}
                    alt={report?.animalType}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-bold text-gray-800 capitalize text-lg">
                        {report?.animalType || "Animal"}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        📍 {report?.location?.address || "Unknown location"}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Applied:{" "}
                        {new Date(app.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <span
                      className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${st.bg} ${st.text}`}
                    >
                      {st.icon} {app.status}
                    </span>
                  </div>

                  {/* Awaiting completion banner */}
                  {isAwaiting && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <p className="text-sm font-semibold text-blue-800">
                          🤝 Volunteer has confirmed handover!
                        </p>
                        <p className="text-xs text-blue-600 mt-0.5">
                          Please confirm that you have received the animal to
                          complete the adoption.
                        </p>
                      </div>
                      <button
                        onClick={() => handleAdopterConfirm(app._id)}
                        disabled={confirming === app._id}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold
                                   hover:bg-blue-700 transition disabled:opacity-60 shrink-0"
                      >
                        {confirming === app._id
                          ? "Confirming…"
                          : "✅ Confirm Receipt"}
                      </button>
                    </div>
                  )}

                  {/* Completed banner */}
                  {isCompleted && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <p className="text-sm font-semibold text-emerald-800">
                        🎉 Adoption Complete!
                      </p>
                      <p className="text-xs text-emerald-600 mt-0.5">
                        Completed on{" "}
                        {app.completedAt
                          ? new Date(app.completedAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )
                          : "—"}
                      </p>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-700 transition"
                      onClick={() => {
                        setSelectedReportIdForApp(report._id);
                        setShowAppModal(true);
                      }}
                    >
                      📄 Application
                    </button>
                    <button
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-semibold text-gray-700 transition"
                      onClick={() => {
                        setMinimalReport(report);
                        setShowMinimalModal(true);
                      }}
                    >
                      🔍 View Details
                    </button>
                    {hasVolunteer ? (
                      <button
                        className="px-3 py-1.5 bg-[#A14100] text-white rounded-lg text-xs font-semibold
                                   hover:bg-[#8f3900] transition"
                        onClick={() => {
                          setChatApplication({
                            _id: app._id,
                            animalType: report?.animalType,
                          });
                          setShowChatModal(true);
                        }}
                      >
                        💬 Chat with Volunteer
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 bg-gray-50 text-gray-400 rounded-lg text-xs border border-dashed border-gray-200 cursor-not-allowed">
                        💬 No volunteer yet
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <ApplicationModal
        open={showAppModal}
        onClose={() => setShowAppModal(false)}
        reportId={selectedReportIdForApp}
      />

      {showMinimalModal && minimalReport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-6 relative overflow-y-auto max-h-[90vh]">
            <button
              className="absolute top-3 right-3 text-gray-600 font-bold text-xl"
              onClick={() => setShowMinimalModal(false)}
            >
              ✕
            </button>
            <img
              src={minimalReport.imageUrl || ""}
              alt={minimalReport.animalType}
              className="w-full h-60 object-cover rounded-lg mb-4"
            />
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <strong>Animal:</strong> {minimalReport.animalType || "N/A"}
              </p>
              <p>
                <strong>Location:</strong>{" "}
                {minimalReport.location?.address || "N/A"}
              </p>
              <p>
                <strong>Lead Volunteer:</strong>{" "}
                {minimalReport.leadVolunteer?.name || "Not Assigned Yet"}
              </p>
              <p>
                <strong>Initial Condition:</strong>{" "}
                {minimalReport.description || "N/A"}
              </p>
              {minimalReport.treatmentDetails && (
                <p>
                  <strong>Treatment Summary:</strong>{" "}
                  {minimalReport.treatmentDetails}
                </p>
              )}
              {minimalReport.finalOutcome && (
                <p>
                  <strong>Final Outcome:</strong> {minimalReport.finalOutcome}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {showChatModal && chatApplication && (
        <AdoptionChatModal
          applicationId={chatApplication._id}
          animalType={chatApplication.animalType}
          onClose={() => {
            setShowChatModal(false);
            setChatApplication(null);
          }}
        />
      )}
    </div>
  );
};

export default MyAdoptionRequests;
