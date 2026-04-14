import React, { useEffect, useState } from "react";
import axios from "axios";
import ApplicationModal from "./ApplicationModal";
import ReportDetailsModal from "./ReportDetailsModal";
import AdoptionChatModal from "./AdoptionChatModal";
import API_BASE_URL from "../config/api";

const STATUS_CONFIG = {
  Pending: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
    label: "Pending Review",
  },
  Approved: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
    label: "Approved",
  },
  Rejected: {
    bg: "bg-red-100",
    text: "text-red-600",
    dot: "bg-red-500",
    label: "Not Approved",
  },
};

const MyAdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null);

  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedReportIdForApp, setSelectedReportIdForApp] = useState(null);
  const [showMinimalModal, setShowMinimalModal] = useState(false);
  const [minimalReport, setMinimalReport] = useState(null);
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatApplication, setChatApplication] = useState(null);

  const token = localStorage.getItem("token");

  const loadRequests = async () => {
    try {
      const res = await axios.get("${API_BASE_URL}/api/adoption/my", {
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
        `${API_BASE_URL}/api/adoption/${appId}/adopter-confirm`,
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
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#FFE4C4] h-28 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <SectionHeader
          title="My Adoption Requests"
          subtitle="Track the progress of your adoption applications"
        />
        <div className="bg-white rounded-2xl border border-[#FFE4C4] shadow-sm p-12 text-center mt-5">
          <div className="w-14 h-14 rounded-full bg-[#FFF7ED] flex items-center justify-center text-2xl mx-auto mb-3 border border-[#FFE4C4]">
            ☐
          </div>
          <p
            className="font-semibold text-[#4A2C0A]"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            No adoption requests yet
          </p>
          <p className="text-sm text-[#8B6340] mt-1">
            Browse animals above and apply to adopt one!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
      <SectionHeader
        title="My Adoption Requests"
        subtitle={`${requests.length} application${requests.length !== 1 ? "s" : ""} submitted`}
      />

      <div className="mt-5 space-y-3">
        {requests.map((app) => {
          const report = app.reportId;
          const hasVolunteer = !!report?.leadVolunteer;
          const sc = STATUS_CONFIG[app.status] || STATUS_CONFIG.Pending;
          const awaitingAdopterConfirm =
            app.status === "Approved" && !app.adopterConfirmed;
          const isCompleted = app.status === "Approved" && app.adopterConfirmed;

          return (
            <div
              key={app._id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${awaitingAdopterConfirm ? "border-[#6EE7B7]" : isCompleted ? "border-[#6EE7B7]" : app.status === "Rejected" ? "border-red-200" : "border-[#FFE4C4]"}`}
            >
              <div className="flex flex-col sm:flex-row">
                <div className="sm:w-28 sm:h-full h-40 shrink-0">
                  <img
                    src={report?.imageUrl || "/placeholder.jpg"}
                    alt={report?.animalType}
                    className="w-full h-full object-cover sm:rounded-l-2xl"
                    style={{ minHeight: "7rem" }}
                  />
                </div>

                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p
                        className="font-bold text-[#1A0A00] text-lg capitalize"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {report?.animalType || "Animal"}
                      </p>
                      <p className="text-xs text-[#8B6340] mt-0.5">
                        {report?.location?.address || "Unknown location"}
                      </p>
                      <p className="text-xs text-[#8B6340] mt-0.5">
                        Applied{" "}
                        {new Date(app.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${sc.bg} ${sc.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {sc.label}
                      {isCompleted && " · Complete"}
                    </span>
                  </div>

                  {awaitingAdopterConfirm && (
                    <div className="mt-3 p-3 bg-[#D1FAE5] border border-[#6EE7B7] rounded-xl flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <p className="text-sm font-semibold text-[#065F46]">
                          Your application was approved!
                        </p>
                        <p className="text-xs text-[#065F46] mt-0.5 opacity-80">
                          Confirm receipt to complete the adoption.
                        </p>
                      </div>
                      <button
                        onClick={() => handleAdopterConfirm(app._id)}
                        disabled={confirming === app._id}
                        className="text-white px-4 py-2 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 shrink-0"
                        style={{
                          background:
                            "linear-gradient(135deg, #065F46, #10B981)",
                        }}
                      >
                        {confirming === app._id
                          ? "Confirming…"
                          : "Confirm Receipt"}
                      </button>
                    </div>
                  )}

                  {isCompleted && (
                    <div className="mt-3 p-3 bg-[#D1FAE5] border border-[#6EE7B7] rounded-xl">
                      <p className="text-sm font-semibold text-[#065F46]">
                        Adoption Complete!
                      </p>
                      <p className="text-xs text-[#065F46] mt-0.5 opacity-80">
                        {app.completedAt
                          ? `Completed ${new Date(app.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                          : ""}
                      </p>
                    </div>
                  )}

                  {app.status === "Rejected" && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                      <p className="text-sm font-semibold text-red-700">
                        Application not approved this time.
                      </p>
                      <p className="text-xs text-red-500 mt-0.5">
                        Feel free to browse other animals available for
                        adoption.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mt-4">
                    <button
                      onClick={() => {
                        setSelectedReportIdForApp(report._id);
                        setShowAppModal(true);
                      }}
                      className="px-3 py-1.5 bg-[#FFF7ED] hover:bg-[#FFE4C4] border border-[#FFE4C4] rounded-xl text-xs font-semibold text-[#A14100] transition-colors"
                    >
                      View Application
                    </button>
                    <button
                      onClick={() => {
                        setMinimalReport(report);
                        setShowMinimalModal(true);
                      }}
                      className="px-3 py-1.5 bg-[#FFF7ED] hover:bg-[#FFE4C4] border border-[#FFE4C4] rounded-xl text-xs font-semibold text-[#A14100] transition-colors"
                    >
                      View Details
                    </button>
                    {hasVolunteer ? (
                      <button
                        onClick={() => {
                          setChatApplication({
                            _id: app._id,
                            animalType: report?.animalType,
                          });
                          setShowChatModal(true);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
                        style={{
                          background:
                            "linear-gradient(135deg, #A14100, #EA6A00)",
                        }}
                      >
                        Chat with Volunteer
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 bg-[#FFF7ED] text-[#C4956A] rounded-xl text-xs border border-dashed border-[#FFE4C4] cursor-not-allowed">
                        No volunteer yet
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ApplicationModal
        open={showAppModal}
        onClose={() => setShowAppModal(false)}
        reportId={selectedReportIdForApp}
      />

      {showMinimalModal && minimalReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
            <div className="relative">
              <img
                src={minimalReport.imageUrl || ""}
                alt={minimalReport.animalType}
                className="w-full h-48 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <button
                onClick={() => setShowMinimalModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-gray-600 hover:bg-white text-sm font-bold"
              >
                ✕
              </button>
              <p
                className="absolute bottom-4 left-5 text-white text-2xl font-bold capitalize"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {minimalReport.animalType}
              </p>
            </div>
            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <InfoBlock
                  label="Location"
                  value={minimalReport.location?.address || "N/A"}
                />
                <InfoBlock
                  label="Lead Volunteer"
                  value={
                    minimalReport.leadVolunteer?.name || "Not Assigned Yet"
                  }
                />
              </div>
              {minimalReport.description && (
                <InfoBlock
                  label="Condition"
                  value={minimalReport.description}
                />
              )}
              {minimalReport.treatmentDetails && (
                <InfoBlock
                  label="Treatment Summary"
                  value={minimalReport.treatmentDetails}
                />
              )}
              {minimalReport.finalOutcome && (
                <InfoBlock
                  label="Final Outcome"
                  value={minimalReport.finalOutcome}
                />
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

function SectionHeader({ title, subtitle }) {
  return (
    <div>
      <h2
        className="text-xl font-bold text-[#1A0A00]"
        style={{ fontFamily: "'Fraunces', serif" }}
      >
        {title}
      </h2>
      {subtitle && <p className="text-sm text-[#8B6340] mt-0.5">{subtitle}</p>}
    </div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-3 py-2.5">
      <p className="text-[10px] font-semibold text-[#8B6340] uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <p className="text-sm text-[#1A0A00] leading-snug">{value}</p>
    </div>
  );
}

export default MyAdoptionRequests;
