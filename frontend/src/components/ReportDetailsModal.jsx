import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import gsap from "gsap";

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-700",
  "In Progress": "bg-orange-100 text-orange-700",
  Rescued: "bg-green-100 text-green-700",
  Adopted: "bg-blue-100 text-blue-700",
};

const ReportDetailsModal = ({ isOpen, report, onClose }) => {
  const modalRef = useRef(null);
  const boxRef = useRef(null);
  const imageRef = useRef(null);
  const detailsRef = useRef(null);
  const mapRef = useRef(null);

  // ▶ Opening Animation
  useEffect(() => {
    if (!isOpen) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    tl.fromTo(
      modalRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.35 }
    );

    tl.fromTo(
      boxRef.current,
      { opacity: 0, scale: 0.85, y: 50 },
      { opacity: 1, scale: 1, y: 0, duration: 0.45 },
      0.1
    );

    tl.fromTo(
      imageRef.current,
      { opacity: 0, y: 25 },
      { opacity: 1, y: 0, duration: 0.45 },
      0.25
    );

    tl.fromTo(
      detailsRef.current.children,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.08,
      },
      0.25
    );

    if (mapRef.current) {
      tl.fromTo(
        mapRef.current,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.45 },
        0.35
      );
    }
  }, [isOpen]);

  // ▶ Closing animation
  const handleClose = () => {
    const tl = gsap.timeline({
      onComplete: onClose,
    });

    tl.to(boxRef.current, {
      opacity: 0,
      scale: 0.85,
      y: 40,
      duration: 0.35,
    });

    tl.to(
      modalRef.current,
      { opacity: 0, duration: 0.25 },
      "-=0.15"
    );
  };

  if (!isOpen || !report) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] 
      flex justify-center items-center p-3"
    >
      <div
        ref={boxRef}
        className="
          bg-white w-full max-w-4xl rounded-2xl shadow-2xl 
          overflow-hidden max-h-[90vh] flex flex-col modal-box
        "
      >

        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3 border-b bg-[#FFF1F1]">
          <h2 className="text-xl font-bold text-[#352417]">Report Details</h2>
          <button
            onClick={handleClose}
            className="text-2xl leading-none hover:scale-110 transition"
          >
            ✖
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 overflow-y-auto">

          {/* IMAGE WITH HOVER ZOOM */}
          <div
            ref={imageRef}
            className="bg-[#FFEDED] p-3 flex justify-center items-center md:h-full"
          >
            <div className="overflow-hidden rounded-xl w-full">
              <img
                src={report.imageUrl}
                alt="Stray"
                className="
                  w-full max-h-[280px] md:max-h-[500px] object-cover rounded-xl 
                  transition-transform duration-500 hover:scale-110
                "
              />
            </div>
          </div>

          {/* DETAILS */}
          <div className="p-5 space-y-4 overflow-y-auto max-h-[65vh] md:max-h-[80vh]">
            <div ref={detailsRef} className="space-y-4">

              <span
                className={`px-4 py-1 inline-block rounded-full text-sm font-semibold ${statusColors[report.status]}`}
              >
                {report.status}
              </span>

              <div>
                <p className="text-sm font-bold text-gray-600">Animal Type</p>
                <p className="text-lg">{report.animalType}</p>
              </div>

              <div>
                <p className="text-sm font-bold text-gray-600">Reported On</p>
                <p>{new Date(report.createdAt).toLocaleString()}</p>
              </div>

              <div>
                <p className="text-sm font-bold text-gray-600">
                  Condition / Description
                </p>
                <p className="text-gray-800">
                  {report.description || "No description provided"}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-600">Location</p>
                <p className="text-gray-700">{report.location?.address}</p>

                {/* MAP */}
                {report.location?.lat && (
                  <div
                    ref={mapRef}
                    className="rounded-xl overflow-hidden shadow h-[180px] sm:h-[220px] w-full"
                  >
                    <MapContainer
                      center={[report.location.lat, report.location.lng]}
                      zoom={15}
                      scrollWheelZoom={false}
                      className="w-full h-full"
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker
                        position={[report.location.lat, report.location.lng]}
                      />
                    </MapContainer>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportDetailsModal;
