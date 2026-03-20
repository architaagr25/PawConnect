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
    if (!modalRef.current || !boxRef.current) return;
    gsap.fromTo(
      modalRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.3 },
    );
    gsap.fromTo(boxRef.current, { scale: 0.95 }, { scale: 1, duration: 0.3 });
  }, []);

  if (!report) return null;

  return (
    <>
      {/* BACKDROP */}
      <div
        ref={modalRef}
        className="fixed inset-0 bg-black/50 z-50 flex justify-center items-start overflow-y-auto p-4"
      >
        {/* MODAL */}
        <div
          ref={boxRef}
          className="
            bg-white w-full max-w-5xl rounded-2xl shadow-xl overflow-hidden 
            grid grid-cols-1 md:grid-cols-2 
            mt-10 mb-10
          "
        >
          {/* LEFT IMAGE */}
          <div className="relative">
            <img
              src={report.imageUrl}
              alt=""
              className="w-full h-60 md:h-full object-cover"
            />

            <button
              className="absolute top-3 right-3 bg-white/80 rounded-full px-2 py-1 md:hidden"
              onClick={onClose}
            >
              ✕
            </button>
          </div>

          {/* RIGHT DETAILS */}
          <div className="p-6 overflow-y-auto max-h-[80vh] space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Report Details</h2>
              <button className="hidden md:block" onClick={onClose}>
                ✕
              </button>
            </div>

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
            {/* VOLUNTEER INFO */}
            <div className="bg-gray-50 border rounded-xl p-4 text-sm space-y-2">
              <p>
                <strong>Lead Volunteer:</strong>{" "}
                {report.leadVolunteer?.name || "Not Assigned Yet"}
              </p>

              <p>
                <strong>Support Volunteers:</strong>{" "}
                {report.supportVolunteers?.length > 0
                  ? report.supportVolunteers.map((v) => v.name).join(", ")
                  : "None"}
              </p>
            </div>
            {report.status === "Rescued" && report.finalOutcome && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm">
                <strong>Final Outcome:</strong> {report.finalOutcome}
              </div>
            )}
            {report.treatmentDetails && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm">
                <strong>Treatment Details:</strong>
                <p className="mt-1">{report.treatmentDetails}</p>
              </div>
            )}

            {report.location?.lat && (
              <div className="mt-3">
                <MapContainer
                  center={[report.location.lat, report.location.lng]}
                  zoom={15}
                  scrollWheelZoom={false}
                  className="h-40 sm:h-48 w-full rounded-xl"
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker
                    position={[report.location.lat, report.location.lng]}
                  />
                </MapContainer>
              </div>
            )}

            <button
              onClick={() => setShowTimeline(true)}
              className="w-full mt-4 px-5 py-2 bg-orange-600 text-white rounded-lg"
            >
              View Rescue Timeline
            </button>
          </div>
        </div>
      </div>

      {/* TIMELINE MODAL */}
      <ReportTimelineModal
        isOpen={showTimeline}
        report={report}
        onClose={() => setShowTimeline(false)}
      />
    </>
  );
};

export default ReportDetailsModal;
