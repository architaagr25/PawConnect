import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import gsap from "gsap";
import ReportTimelineModal from "./ReportTimelineModal";

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-700",
  Assigned: "bg-orange-100 text-orange-700",
  Rescued: "bg-green-100 text-green-700",
};

const ReportDetailsModal = ({ report, onClose }) => {
  const modalRef = useRef(null);
  const boxRef = useRef(null);
  const [showTimeline, setShowTimeline] = useState(false);

  useEffect(() => {
    gsap.fromTo(
      modalRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.3 },
    );
  }, []);

  if (!report) return null;

  return (
    <>
      <div
        ref={modalRef}
        className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
      >
        <div
          ref={boxRef}
          className="bg-white w-full max-w-3xl rounded-2xl overflow-hidden shadow-xl"
        >
          <div className="flex justify-between px-6 py-4 border-b">
            <h2 className="text-xl font-bold">Report Details</h2>
            <button onClick={onClose}>✕</button>
          </div>

          <img
            src={report.imageUrl}
            alt=""
            className="w-full h-64 object-cover"
          />

          <div className="p-6 space-y-4">
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[report.status]}`}
            >
              {report.status}
            </span>

            <p>
              <strong>Animal:</strong> {report.animalType}
            </p>
            <p>
              <strong>Description:</strong> {report.description}
            </p>
            <p>
              <strong>Location:</strong> {report.location?.address}
            </p>

            {report.location?.lat && (
              <MapContainer
                center={[report.location.lat, report.location.lng]}
                zoom={15}
                scrollWheelZoom={false}
                className="h-48 w-full rounded-xl"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[report.location.lat, report.location.lng]} />
              </MapContainer>
            )}

            <button
              onClick={() => setShowTimeline(true)}
              className="mt-4 px-5 py-2 bg-orange-600 text-white rounded-lg"
            >
              View Rescue Timeline
            </button>
          </div>
        </div>
      </div>

      <ReportTimelineModal
        isOpen={showTimeline}
        report={report}
        onClose={() => setShowTimeline(false)}
      />
    </>
  );
};

export default ReportDetailsModal;
