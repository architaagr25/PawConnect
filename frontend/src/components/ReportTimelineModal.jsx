import React from "react";

const ReportTimelineModal = ({ isOpen, report, onClose }) => {
  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl p-6 w-[90%] max-w-lg">
        <h3 className="text-2xl font-bold mb-4">🐶 Report Timeline</h3>

        <div className="border-l-2 border-gray-300 pl-4">
          {report.updates.map((u, i) => (
            <div key={i} className="mb-3">
              <p className="font-semibold">{u.status}</p>
              <p className="text-sm text-gray-600">{u.message}</p>
              <p className="text-xs text-gray-400">{new Date(u.timestamp).toLocaleString()}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ReportTimelineModal;
