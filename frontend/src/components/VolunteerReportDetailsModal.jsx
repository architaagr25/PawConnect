import React, { useState } from "react";

export default function VolunteerReportDetailsModal({ report, onClose }) {
  const [loading, setLoading] = useState(false);

  if (!report) return null;

  const token = localStorage.getItem("token");

  const handleLeadRescue = async () => {
    if (!report?._id) {
      console.error("Invalid report ID:", report);
      alert("Something went wrong. Invalid report.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:5000/api/volunteer/lead/${report._id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to assign rescue");
        return;
      }

      alert("✅ Rescue assigned successfully");

      // Close modal and let parent refresh
      onClose();
    } catch (err) {
      console.error("Lead rescue error:", err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSupport = async () => {
    if (!report?._id) {
      console.error("Invalid report ID:", report);
      alert("Something went wrong. Invalid report.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:5000/api/volunteer/support/${report._id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to join as support");
        return;
      }

      alert("🤝 Joined as support");

      // Close modal and let parent refresh
      onClose();
    } catch (err) {
      console.error("Support error:", err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white w-full max-w-3xl rounded-2xl overflow-hidden shadow-xl relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white rounded-full p-2 shadow"
        >
          ✕
        </button>

        {/* Image */}
        <img
          src={report.imageUrl}
          alt=""
          className="w-full h-80 object-cover"
        />

        {/* Badges */}
        <div className="absolute top-6 left-6 flex gap-3">
          <span className="px-4 py-1 bg-black/50 text-white rounded-full text-sm">
            {report.severity}
          </span>
          <span className="px-4 py-1 bg-black/40 text-white rounded-full text-sm">
            {report.status}
          </span>
        </div>

        {/* Info */}
        <div className="p-6">
          <p className="text-gray-600">📍 {report.location?.address}</p>

          <p className="mt-4 text-gray-700">{report.description}</p>

          <a
            href={`https://www.google.com/maps?q=${report.location.lat},${report.location.lng}`}
            target="_blank"
            rel="noreferrer"
            className="block mt-5 py-3 text-center rounded-xl border text-orange-700 border-orange-300 hover:bg-orange-50"
          >
            Open in Google Maps
          </a>
          {/* Volunteer Info */}
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-700">
              <strong>Lead Volunteer:</strong>{" "}
              {report.leadVolunteer?.name || "Not Assigned"}
            </p>

            <p className="text-sm text-gray-700">
              <strong>Support Volunteers:</strong>{" "}
              {report.supportVolunteers?.length > 0
                ? report.supportVolunteers.map((v) => v.name).join(", ")
                : "None"}
            </p>
          </div>
          {report.status !== "Rescued" && (
            <div className="flex gap-4 mt-6">
              {/* Lead Button */}
              {!report.leadVolunteer ? (
                <button
                  disabled={loading}
                  onClick={handleLeadRescue}
                  className="flex-1 py-3 bg-orange-700 text-white rounded-xl disabled:opacity-50"
                >
                  Lead Rescue
                </button>
              ) : (
                <button
                  disabled
                  className="flex-1 py-3 bg-orange-700 text-white rounded-xl opacity-50 cursor-not-allowed"
                >
                  Lead already assigned
                </button>
              )}

              {/* Support Button */}
              {report.supportVolunteers?.length >= 5 ? (
                <button
                  disabled
                  className="flex-1 py-3 bg-gray-200 rounded-xl opacity-50 cursor-not-allowed"
                >
                  Support Full
                </button>
              ) : (
                <button
                  disabled={loading}
                  onClick={handleJoinSupport}
                  className="flex-1 py-3 bg-gray-200 rounded-xl disabled:opacity-50"
                >
                  Join as Support
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
