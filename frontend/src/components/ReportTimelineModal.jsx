import React from "react";

const ReportTimelineModal = ({ isOpen, report, onClose }) => {
  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl p-6 w-[90%] max-w-lg">
        <h3 className="text-2xl font-bold mb-4">🐾 Rescue Timeline</h3>

        <div className="border-l-2 border-gray-300 pl-4 space-y-4">
          {(report.updates || []).map((u, i) => (
            <div key={i}>
              <p className="font-semibold text-sm">{u.status}</p>
              <p className="text-sm text-gray-600">{u.message}</p>
              <p className="text-xs text-gray-400">
                {new Date(u.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="mt-6 px-5 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ReportTimelineModal;
