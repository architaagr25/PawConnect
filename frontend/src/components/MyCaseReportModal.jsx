import React, { useState } from "react";
const token = localStorage.getItem("token");
const API_URL = "http://localhost:5000"; // ✅ backend port

export default function MyCaseReportModal({ report, onClose, onUpdate }) {
  const [updateText, setUpdateText] = useState("");
  const [treatmentDetails, setTreatmentDetails] = useState("");
  const [finalOutcome, setFinalOutcome] = useState("");
  const [showCompletionOptions, setShowCompletionOptions] = useState(false);

  if (!report) return null;

  const handleAddUpdate = async () => {
    if (!updateText.trim()) return;

    try {
      const res = await fetch(
        `${API_URL}/api/reports/${report._id}/addUpdate`,
        {
          // ✅ fixed URL
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ updateText }),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        alert(
          text.message || "Only the Lead Volunteer can perform this action",
        );
        return;
      }

      const data = await res.json();
      onUpdate(data);
      setUpdateText("");
    } catch (err) {
      console.error("Fetch failed:", err);
    }
  };

  const handleAddTreatment = async () => {
    if (!treatmentDetails.trim()) return;

    try {
      const res = await fetch(
        `${API_URL}/api/reports/${report._id}/add-treatment`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ treatmentDetails }),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        alert(
          text.message || "Only the Lead Volunteer can perform this action",
        );
        return;
      }

      const data = await res.json();
      onUpdate(data);
      setTreatmentDetails("");
    } catch (err) {
      console.error("Fetch failed:", err);
    }
  };

  const handleMarkCompleted = () => {
    setShowCompletionOptions(true);
  };

  const handleFinalOutcomeSubmit = async () => {
    if (!finalOutcome) return;

    try {
      const res = await fetch(`${API_URL}/api/reports/${report._id}/complete`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ finalOutcome }),
      });

      if (!res.ok) {
        const text = await res.text();
        alert(
          text.message || "Only the Lead Volunteer can perform this action",
        );
        return;
      }

      const data = await res.json();
      onUpdate(data);
      setShowCompletionOptions(false);
      onClose();
    } catch (err) {
      console.error("Fetch failed:", err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className="
          bg-white w-full max-w-2xl rounded-2xl shadow-xl relative
          max-h-[90vh] overflow-y-auto
          flex flex-col
        "
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white rounded-full p-2 shadow z-50"
        >
          ✕
        </button>

        {/* Header */}
        <div className="p-5 border-b sticky top-0 bg-white z-40">
          <h2 className="text-2xl font-semibold text-gray-800">Case Details</h2>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-6">
          {/* INFO BOX */}
          <div className="bg-gray-50 border rounded-xl p-4 space-y-2 text-sm">
            <p>
              <strong className="text-gray-700">Animal Type:</strong>{" "}
              {report.animalType}
            </p>
            <p>
              <strong className="text-gray-700">Location:</strong>{" "}
              {report.location?.address}
            </p>
            <p>
              <strong className="text-gray-700">Description:</strong>{" "}
              {report.description}
            </p>
            <p>
              <strong className="text-gray-700">Status:</strong> {report.status}
            </p>
            <p>
              <strong className="text-gray-700">Lead Volunteer:</strong>{" "}
              {report.leadVolunteer?.name || "Not Assigned"}
            </p>
          </div>

          {/* UPDATES */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Updates</h3>
            <div className="bg-gray-50 border rounded-xl p-3 max-h-40 overflow-y-auto text-sm">
              {report.updates?.length > 0 ? (
                report.updates.map((u, idx) => (
                  <p
                    key={u._id || `${idx}-${u.message.substring(0, 10)}`} // ✅ unique key
                    className="py-1 border-b text-gray-700"
                  >
                    • {u.message || u}
                  </p>
                ))
              ) : (
                <p className="text-gray-400">No updates yet.</p>
              )}
            </div>

            <textarea
              className="w-full mt-3 border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
              placeholder="Add case update..."
              value={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
            ></textarea>

            <button
              onClick={handleAddUpdate}
              className="mt-2 w-full py-3 bg-orange-700 text-white rounded-xl hover:bg-orange-800 transition"
            >
              Add Update
            </button>
          </div>

          {/* TREATMENT */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Treatment Details
            </h3>

            <textarea
              className="w-full border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
              placeholder="Add treatment notes..."
              value={treatmentDetails}
              onChange={(e) => setTreatmentDetails(e.target.value)}
            ></textarea>

            <button
              onClick={handleAddTreatment}
              className="mt-2 w-full py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition"
            >
              Save Treatment
            </button>
          </div>

          {/* COMPLETE CASE */}
          {!showCompletionOptions && report.status !== "Rescued" && (
            <button
              onClick={handleMarkCompleted}
              className="w-full py-3 bg-orange-800 text-white rounded-xl hover:bg-orange-950 transition"
            >
              Mark Case as Completed
            </button>
          )}

          {/* OUTCOME */}
          {showCompletionOptions && (
            <div>
              <label className="text-gray-700 font-semibold text-lg">
                Final Outcome:
              </label>

              <select
                className="w-full border p-3 rounded-xl mt-2 bg-gray-50"
                value={finalOutcome}
                onChange={(e) => setFinalOutcome(e.target.value)}
              >
                <option value="">Select...</option>
                <option value="Rescued">Rescued</option>
                <option value="Sent to NGO">Sent to NGO</option>
                <option value="Put for Adoption">Put for Adoption</option>
              </select>

              <button
                onClick={handleFinalOutcomeSubmit}
                className="mt-3 w-full py-3 bg-orange-700 text-white rounded-xl hover:bg-orange-800 transition"
              >
                Submit Outcome
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
