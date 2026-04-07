import React, { useEffect, useState } from "react";
import axios from "axios";
import ApplicationModal from "./ApplicationModal";
import ReportDetailsModal from "./ReportDetailsModal";

const MyAdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedReportIdForApp, setSelectedReportIdForApp] = useState(null);

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReportIdForDetails, setSelectedReportIdForDetails] = useState(null);

  // Minimal modal state
  const [showMinimalModal, setShowMinimalModal] = useState(false);
  const [minimalReport, setMinimalReport] = useState(null);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/adoption/my", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setRequests(res.data);
      } catch (err) {
        console.error("Failed to load adoption requests:", err);
      } finally {
        setLoading(false);
      }
    };
    loadRequests();
  }, []);

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-4 sm:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-2">My Adoption Requests</h1>
      <p className="mb-6 text-gray-600">Track the progress of your adoption applications</p>

      <div className="overflow-x-auto bg-white shadow rounded-xl">
        <table className="w-full min-w-[600px]">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">ANIMAL</th>
              <th className="p-3">TYPE</th>
              <th className="p-3">STATUS</th>
              <th className="p-3">SUBMITTED</th>
              <th className="p-3">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((app) => {
              const report = app.reportId; // Extract the populated report
              return (
                <tr key={app._id} className="border-t">
                  <td className="p-3 flex items-center gap-3">
                    <img
                      src={report?.imageUrl || ""}
                      alt={report?.animalType || "animal"}
                      className="w-12 h-12 rounded object-cover"
                    />
                    <div>
                      <p className="font-semibold">{report?.animalType || "N/A"}</p>
                    </div>
                  </td>

                  <td className="p-3">{report?.animalType || "N/A"}</td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        app.status === "Approved"
                          ? "bg-green-100 text-green-700"
                          : app.status === "Rejected"
                          ? "bg-red-100 text-red-600"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>

                  <td className="p-3">
                    {new Date(app.createdAt).toISOString().split("T")[0]}
                  </td>

                  <td className="p-3 flex flex-wrap gap-2">
                    <button
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md text-sm"
                      onClick={() => {
                        setSelectedReportIdForApp(report._id);
                        setShowAppModal(true);
                      }}
                    >
                      Application
                    </button>

                    <button
                      className="px-3 py-1 bg-gray-100 rounded-md text-sm"
                      onClick={() => {
                        setMinimalReport(report); // use report directly
                        setShowMinimalModal(true);
                      }}
                    >
                      View Details
                    </button>

                    <button
                      className="px-3 py-1 bg-orange-600 text-white rounded-md text-sm"
                      onClick={() =>
                        (window.location.href = `/chat/${report._id}`)
                      }
                    >
                      Chat
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Application Modal */}
      <ApplicationModal
        open={showAppModal}
        onClose={() => setShowAppModal(false)}
        reportId={selectedReportIdForApp}
      />

      {/* Full Report Details Modal */}
      <ReportDetailsModal
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        reportId={selectedReportIdForDetails}
      />

      {/* Minimal Modal */}
      {showMinimalModal && minimalReport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl p-6 relative overflow-y-auto max-h-[90vh]">
            <button
              className="absolute top-3 right-3 text-gray-600 font-bold text-xl"
              onClick={() => setShowMinimalModal(false)}
            >
              ✕
            </button>

            <img
              src={minimalReport.imageUrl || ""}
              alt={minimalReport.animalType || "animal"}
              className="w-full h-60 sm:h-72 object-cover rounded-lg mb-4"
            />

            <p className="text-lg font-semibold mb-2">
              <strong>Animal:</strong> {minimalReport.animalType || "N/A"}
            </p>

            <p className="mb-2">
              <strong>Location:</strong> {minimalReport.location?.address || "N/A"}
            </p>

            <p className="mb-2">
              <strong>Lead Volunteer:</strong>{" "}
              {minimalReport.leadVolunteer?.name || "Not Assigned Yet"}
            </p>

            <p className="mb-2">
              <strong>Initial Condition:</strong> {minimalReport.description || "N/A"}
            </p>

            {minimalReport.treatmentDetails && (
              <p className="mb-2">
                <strong>Final Treatment Summary:</strong> {minimalReport.treatmentDetails}
              </p>
            )}

            {minimalReport.finalOutcome && (
              <p className="mb-2">
                <strong>Final Outcome:</strong> {minimalReport.finalOutcome}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAdoptionRequests;