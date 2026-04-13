import React from "react";

export default function CompletedCaseReportModal({ report, onClose }) {
  if (!report) return null;

  const leadName =
    report.leadVolunteer?.fullName ||
    report.leadVolunteer?.name ||
    "Not Assigned";
  const supportNames = report.supportVolunteers?.length
    ? report.supportVolunteers.map((v) => v.fullName || v.name).join(", ")
    : "None";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-[100] p-4 overflow-y-auto py-8">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
        {/* Hero image */}
        <div className="relative">
          <img
            src={report.imageUrl}
            alt="animal"
            className="w-full h-48 object-cover"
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
            <div className="flex gap-2 mt-1">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46]">
                Rescued
              </span>
              {report.finalOutcome && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white">
                  {report.finalOutcome}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3">
            <InfoBlock
              label="Location"
              value={report.location?.address || "Unknown"}
            />
            <InfoBlock label="Lead Volunteer" value={leadName} />
            <InfoBlock label="Support" value={supportNames} />
            <InfoBlock
              label="Completed"
              value={
                report.updates?.length
                  ? new Date(
                      report.updates[report.updates.length - 1].createdAt,
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "—"
              }
            />
          </div>

          {/* Description */}
          {report.description && (
            <div>
              <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-2">
                Description
              </p>
              <p className="text-sm text-[#4A2C0A] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-4 py-3 leading-relaxed">
                {report.description}
              </p>
            </div>
          )}

          {/* Rescue timeline */}
          <div>
            <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-3">
              Rescue Timeline
            </p>
            <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-4 max-h-44 overflow-y-auto">
              {report.updates?.length > 0 ? (
                <div className="space-y-3">
                  {report.updates.map((u) => (
                    <div
                      key={u._id}
                      className="bg-white rounded-xl px-3 py-2.5 border border-[#FFE4C4]"
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-bold text-[#A14100]">
                          {u.status}
                        </span>
                        <span className="text-[10px] text-[#8B6340]">
                          {new Date(u.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-[#4A2C0A]">{u.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#8B6340]">No updates available.</p>
              )}
            </div>
          </div>

          {/* Treatment */}
          {report.treatmentDetails && (
            <div>
              <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-2">
                Treatment Summary
              </p>
              <p className="text-sm text-[#4A2C0A] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-4 py-3 leading-relaxed">
                {report.treatmentDetails}
              </p>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-3 py-2.5">
      <p className="text-[10px] font-semibold text-[#8B6340] uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <p className="text-sm text-[#1A0A00] font-medium leading-snug">{value}</p>
    </div>
  );
}
