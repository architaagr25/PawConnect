import React, { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config/api";

const ApplicationModal = ({ open, onClose, reportId }) => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || !reportId) return;

    setLoading(true);
    setApplication(null);

    const fetchApplication = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `${API_BASE_URL}/api/adoption/check/${reportId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (res.data.exists) {
          setApplication(res.data.application);
        }
      } catch (err) {
        console.log("ApplicationModal error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [open, reportId]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-40 z-40"
        onClick={onClose}
      ></div>

      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
                      bg-white shadow-lg rounded-xl p-6 w-[480px] z-50"
      >
        <h2 className="text-2xl font-semibold mb-4">Your Application</h2>

        {loading ? (
          <p>Loading application...</p>
        ) : !application ? (
          <p>No application found.</p>
        ) : (
          <div className="space-y-3">
            <div>
              <strong>Full Name:</strong> {application.fullName}
            </div>
            <div>
              <strong>Phone:</strong> {application.phone}
            </div>
            <div>
              <strong>Address:</strong> {application.address}
            </div>
            <div>
              <strong>Reason:</strong> {application.reason}
            </div>
            <div>
              <strong>Experience:</strong> {application.experience}
            </div>
            <div>
              <strong>Space Description:</strong> {application.spaceDescription}
            </div>

            <div className="mt-4">
              <strong>Status:</strong>{" "}
              <span
                className={`px-3 py-1 rounded-full text-white ${
                  application.status === "Approved"
                    ? "bg-green-500"
                    : application.status === "Rejected"
                      ? "bg-red-500"
                      : "bg-yellow-500"
                }`}
              >
                {application.status}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full bg-gray-800 text-white py-2 rounded-lg"
        >
          Close
        </button>
      </div>
    </>
  );
};

export default ApplicationModal;
