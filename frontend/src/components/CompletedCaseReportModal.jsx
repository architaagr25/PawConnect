import React from "react";

export default function CompletedCaseReportModal({ report, onClose }) {
  if (!report) return null;

  // Extract lead volunteer name safely
  const leadName =
    report.leadVolunteer?.fullName ||
    report.leadVolunteer?.name ||
    "Not Assigned";

  // Extract support volunteer names safely
  const supportNames = report.supportVolunteers?.length
    ? report.supportVolunteers
        .map((v) => v.fullName || v.name)
        .join(", ")
    : "None";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl relative
                      max-h-[90vh] overflow-y-auto border border-orange-200">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-[200]
                     bg-white border border-orange-300 p-2 rounded-full shadow-md
                     hover:bg-orange-50 active:scale-95 transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-orange-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="p-5 border-b bg-[#FFF6F6] sticky top-0 z-50">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#a54403]">
            Completed Rescue Report
          </h2>
          <p className="text-sm text-gray-600">Final documented rescue summary</p>
        </div>

        {/* Body */}
        <div className="p-5 space-y-6">

          {/* Image */}
          <img
            src={report.imageUrl}
            alt="animal case"
            className="w-full h-40 sm:h-64 object-cover rounded-2xl shadow-md border"
          />

          {/* Tags */}
          <div className="flex flex-wrap gap-3 mt-3">
            <span className="px-4 py-2 bg-orange-100 text-orange-700
                             rounded-full text-sm font-medium">
              {report.animalType}
            </span>

            {report.finalOutcome && (
              <span className="px-4 py-2 bg-black text-white rounded-full
                               text-sm font-medium">
                {report.finalOutcome}
              </span>
            )}
          </div>

          {/* Information Section */}
          <div className="bg-[#FFF6F6] border border-orange-200 rounded-2xl
                          p-5 space-y-3 text-sm leading-relaxed">

            <p>
              <strong className="text-[#a54403]">Location:</strong>{" "}
              {report.location?.address}
            </p>

            <p>
              <strong className="text-[#a54403]">Description:</strong>{" "}
              {report.description}
            </p>

            <p>
              <strong className="text-[#a54403]">Lead Volunteer:</strong>{" "}
              {leadName}
            </p>

            <p>
              <strong className="text-[#a54403]">Support Volunteers:</strong>{" "}
              {supportNames}
            </p>

            <p>
              <strong className="text-[#a54403]">Created At:</strong>{" "}
              {new Date(report.createdAt).toLocaleString()}
            </p>

            <p>
              <strong className="text-[#a54403]">Completed At:</strong>{" "}
             {new Date(report.updates[report.updates.length - 1].createdAt)
        .toLocaleString()}
            </p>
          </div>

          {/* Rescue Updates Timeline */}
          <div>
            <h3 className="text-lg font-bold text-[#a54403] mb-2">Rescue Timeline</h3>

            <div className="bg-[#FFF6F6] border border-orange-200 rounded-2xl
                            p-4 max-h-48 overflow-y-auto space-y-2 text-sm">

              {report.updates?.length > 0 ? (
                report.updates.map((u) => (
                  <div
                    key={u._id}
                    className="p-2 bg-white rounded-xl shadow-sm border border-orange-100"
                  >
                    <span className="font-semibold text-orange-700">{u.status}: </span>
                    {u.message}
                    <div className="text-[11px] text-gray-500 mt-1">
                      {new Date(u.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No updates available.</p>
              )}
            </div>
          </div>

          {/* Treatment Summary */}
          <div>
            <h3 className="text-lg font-bold text-[#a54403] mb-2">Treatment Summary</h3>

            <p className="bg-[#FFF6F6] border border-orange-200 rounded-2xl
                          p-4 text-sm leading-relaxed">
              {report.treatmentDetails || "No treatment details available."}
            </p>
          </div>

          {/* Final Outcome */}
          <div>
            <h3 className="text-lg font-bold text-[#a54403] mb-2">Final Outcome</h3>

            <p className="bg-orange-50 border border-orange-200 rounded-2xl
                          p-4 text-sm font-medium text-gray-700">
              {report.finalOutcome}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

