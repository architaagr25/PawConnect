import React, { useEffect, useState } from "react";
import axios from "axios";
import ApplicationModal from "./ApplicationModal";
import ReportDetailsModal from "./ReportDetailsModal"; // ⬅️ ADD THIS

const MyAdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAppModal, setShowAppModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/adoption/my", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        setRequests(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">My Adoption Requests</h1>
      <p className="mb-6 text-gray-600">
        Track the progress of your adoption applications
      </p>

      <div className="bg-white shadow rounded-xl">
        <table className="w-full">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">ANIMAL</th>
              <th className="p-4">TYPE</th>
              <th className="p-4">STATUS</th>
              <th className="p-4">SUBMITTED</th>
              <th className="p-4">ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {requests.map((app) => (
              <tr key={app._id} className="border-t">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={app.reportId?.imageUrl}
                    alt="animal"
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div>
                    <p className="font-semibold">{app.reportId?.animalName}</p>
                  </div>
                </td>

                <td className="p-4">{app.reportId?.species}</td>

                <td className="p-4">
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

                <td className="p-4">
                  {new Date(app.createdAt).toISOString().split("T")[0]}
                </td>

                <td className="p-4 flex gap-3">
                  {/* Application Button */}
                  <button
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg"
                    onClick={() => {
                      setSelectedReport(app.reportId._id);
                      setShowAppModal(true);
                    }}
                  >
                    Application
                  </button>

                  {/* View Details Button */}
                  <button
                    className="px-4 py-2 bg-gray-100 rounded-lg"
                    onClick={() => {
                      setSelectedReportId(app.reportId._id);
                      setShowDetailsModal(true);
                    }}
                  >
                    View Details
                  </button>

                  {/* Chat Button */}
                  <button
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg"
                    onClick={() =>
                      (window.location.href = `/chat/${app.reportId._id}`)
                    }
                  >
                    Chat
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Application Modal */}
      <ApplicationModal
  open={showAppModal}
  onClose={() => setShowAppModal(false)}
reportId={selectedReport}/>

      {/* Report Details Modal */}
      <ReportDetailsModal
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        reportId={selectedReportId}
      />
    </div>
  );
};

export default MyAdoptionRequests;