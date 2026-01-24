import React from "react";

export default function VolunteerReportDetailsModal({ report, onClose }) {
  if (!report) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white w-full max-w-3xl rounded-2xl overflow-hidden shadow-xl relative">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white rounded-full p-2 shadow"
        >
          ✕
        </button>

        {/* Image */}
        <img src={report.imageUrl} className="w-full h-80 object-cover" />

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
          <p className="text-gray-600 flex items-center gap-2">
            📍 {report.location?.address}
            <span className="ml-4">⏱ {report.timeAgo}</span>
          </p>

          <p className="mt-4 text-gray-700 leading-relaxed">
            {report.description}
          </p>

          <p className="mt-4 text-sm text-gray-700">
            Reported by <span className="font-semibold">{report.reporterName || "Citizen"}</span>
          </p>

          {/* Google Maps */}
          <a
            href={`https://www.google.com/maps?q=${report.location.lat},${report.location.lng}`}
            target="_blank"
            className="block mt-5 py-3 text-center rounded-xl border text-orange-700 border-orange-300 hover:bg-orange-50"
          >
            Open in Google Maps
          </a>

          {/* Buttons */}
          <div className="flex gap-4 mt-5">
            <button className="flex-1 py-3 bg-orange-700 text-white rounded-xl">
              Lead Rescue
            </button>
            <button className="flex-1 py-3 bg-gray-200 rounded-xl">
              Join as Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
