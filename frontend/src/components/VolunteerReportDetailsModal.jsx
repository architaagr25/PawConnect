import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useToast } from "./Toast";
import API_BASE_URL from "../../config/api";
export default function VolunteerReportDetailsModal({
  report,
  onClose,
  onSuccess,
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const overlayRef = useRef(null);
  const cardRef = useRef(null);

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

  const token = localStorage.getItem("token");

  const handleLeadRescue = async () => {
    if (!report?._id) {
      toast.error("Invalid report", "Something went wrong.");
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(
        `${API_BASE_URL}/api/volunteer/lead/${report._id}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(
          "Could not assign rescue",
          data.message || "Please try again.",
        );
        return;
      }
      toast.success(
        "Rescue assigned!",
        "You are now the lead volunteer on this case.",
      );
      onSuccess ? onSuccess() : onClose();
    } catch {
      toast.error("Something went wrong", "Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSupport = async () => {
    if (!report?._id) {
      toast.error("Invalid report", "Something went wrong.");
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(
        `${API_BASE_URL}/api/volunteer/support/${report._id}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error("Could not join", data.message || "Please try again.");
        return;
      }
      toast.success("Joined as support", "You're now part of the rescue team.");
      onSuccess ? onSuccess() : onClose();
    } catch {
      toast.error("Something went wrong", "Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const supportCount = report.supportVolunteers?.length || 0;
  const isFull = supportCount >= (report.maxSupportVolunteers || 5);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center overflow-y-auto py-8 px-4"
      onClick={onClose}
    >
      <div
        ref={cardRef}
        className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <img
            src={report.imageUrl}
            alt=""
            className="w-full h-52 object-cover"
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
            <StatusBadge status={report.status} />
          </div>
        </div>

        <div className="p-6 space-y-4">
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
            <p className="text-sm text-[#4A2C0A] leading-relaxed bg-[#FFF7ED] rounded-xl px-4 py-3 border border-[#FFE4C4]">
              {report.description}
            </p>
          )}

          <div className="bg-[#FFF7ED] rounded-xl border border-[#FFE4C4] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-1">
              Rescue Team
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#4A2C0A]">Lead Volunteer</span>
              <span className="text-sm font-semibold text-[#1A0A00]">
                {report.leadVolunteer?.name || "Not assigned yet"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#4A2C0A]">Support</span>
              <span className="text-sm font-semibold text-[#1A0A00]">
                {supportCount > 0
                  ? `${supportCount} / ${report.maxSupportVolunteers || 5}`
                  : "None yet"}
              </span>
            </div>
            {report.supportVolunteers?.length > 0 && (
              <p className="text-xs text-[#8B6340]">
                {report.supportVolunteers.map((v) => v.name).join(", ")}
              </p>
            )}
          </div>

          {report.location?.lat && report.location?.lng && (
            <a
              href={`https://www.google.com/maps?q=${report.location.lat},${report.location.lng}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center w-full py-2.5 rounded-xl text-sm font-semibold border border-[#FFE4C4] text-[#A14100] bg-[#FFF7ED] hover:bg-[#FFE4C4] transition-colors"
            >
              Open in Google Maps
            </a>
          )}

          {report.status !== "Rescued" && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              {!report.leadVolunteer ? (
                <button
                  disabled={loading}
                  onClick={handleLeadRescue}
                  className="py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg, #A14100, #EA6A00)",
                  }}
                >
                  {loading ? "Assigning…" : "Lead Rescue"}
                </button>
              ) : (
                <button
                  disabled
                  className="py-3 rounded-xl text-sm font-semibold text-[#8B6340] bg-[#FFF7ED] border border-[#FFE4C4] opacity-60 cursor-not-allowed"
                >
                  Lead Assigned
                </button>
              )}
              {isFull ? (
                <button
                  disabled
                  className="py-3 rounded-xl text-sm font-semibold text-[#8B6340] bg-[#FFF7ED] border border-[#FFE4C4] opacity-60 cursor-not-allowed"
                >
                  Support Full
                </button>
              ) : (
                <button
                  disabled={loading}
                  onClick={handleJoinSupport}
                  className="py-3 rounded-xl text-sm font-semibold text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors disabled:opacity-60"
                >
                  {loading ? "Joining…" : "Join as Support"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const configs = {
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
  const c = configs[status] || configs.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full mt-1 ${c.bg} ${c.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  );
}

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
