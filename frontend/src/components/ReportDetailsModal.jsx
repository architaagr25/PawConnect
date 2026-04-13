import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import gsap from "gsap";
import ReportTimelineModal from "./ReportTimelineModal";

const statusConfig = {
  Pending: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
  },
  Assigned: {
    bg: "bg-[#DBEAFE]",
    text: "text-[#1E40AF]",
    dot: "bg-[#3B82F6]",
  },
  Rescued: {
    bg: "bg-[#D1FAE5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
  },
};

const ReportDetailsModal = ({ report, onClose }) => {
  const overlayRef = useRef(null);
  const cardRef = useRef(null);
  const [showTimeline, setShowTimeline] = useState(false);

  useEffect(() => {
    if (!overlayRef.current || !cardRef.current) return;
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.25 },
    );
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
    );
  }, []);

  if (!report) return null;

  const sc = statusConfig[report.status] || statusConfig.Pending;

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto py-8 px-4"
        onClick={onClose}
      >
        <div
          ref={cardRef}
          className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <img
              src={report.imageUrl}
              alt={report.animalType}
              className="w-full h-56 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-gray-600 hover:bg-white transition-colors text-sm font-bold"
            >
              ✕
            </button>
            <div className="absolute bottom-4 left-5">
              <p
                className="text-white text-2xl font-bold capitalize"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {report.animalType}
              </p>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full mt-1 ${sc.bg} ${sc.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                {report.status}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <InfoBlock
                label="Location"
                value={report.location?.address || "Unknown"}
              />
              <InfoBlock
                label="Reported"
                value={new Date(report.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              />
            </div>

            {report.description && (
              <div>
                <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-1.5">
                  Description
                </p>
                <p className="text-sm text-[#4A2C0A] leading-relaxed bg-[#FFF7ED] rounded-xl px-4 py-3 border border-[#FFE4C4]">
                  {report.description}
                </p>
              </div>
            )}

            <div className="bg-[#FFF7ED] rounded-xl border border-[#FFE4C4] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-2">
                Rescue Team
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#4A2C0A]">Lead Volunteer</span>
                <span className="text-sm font-semibold text-[#1A0A00]">
                  {report.leadVolunteer?.name || "Not assigned yet"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#4A2C0A]">Support Team</span>
                <span className="text-sm font-semibold text-[#1A0A00]">
                  {report.supportVolunteers?.length > 0
                    ? report.supportVolunteers.map((v) => v.name).join(", ")
                    : "None"}
                </span>
              </div>
            </div>

            {report.status === "Rescued" && report.finalOutcome && (
              <div className="bg-[#D1FAE5] border border-[#6EE7B7] rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-[#065F46] uppercase tracking-wider mb-1">
                  Final Outcome
                </p>
                <p className="text-sm font-semibold text-[#065F46]">
                  {report.finalOutcome}
                </p>
              </div>
            )}

            {report.treatmentDetails && (
              <div className="bg-[#EFF6FF] border border-[#93C5FD] rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-[#1E40AF] uppercase tracking-wider mb-1">
                  Treatment Details
                </p>
                <p className="text-sm text-[#1E40AF] leading-relaxed">
                  {report.treatmentDetails}
                </p>
              </div>
            )}

            {report.location?.lat && (
              <div
                className="rounded-xl overflow-hidden border border-[#FFE4C4]"
                style={{ height: "180px" }}
              >
                <MapContainer
                  center={[report.location.lat, report.location.lng]}
                  zoom={15}
                  scrollWheelZoom={false}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker
                    position={[report.location.lat, report.location.lng]}
                  />
                </MapContainer>
              </div>
            )}

            <button
              onClick={() => setShowTimeline(true)}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #A14100, #EA6A00)",
              }}
            >
              View Rescue Timeline
            </button>
          </div>
        </div>
      </div>

      <ReportTimelineModal
        isOpen={showTimeline}
        report={report}
        onClose={() => setShowTimeline(false)}
      />
    </>
  );
};

function InfoBlock({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-sm text-[#1A0A00] font-medium leading-snug">{value}</p>
    </div>
  );
}

export default ReportDetailsModal;
