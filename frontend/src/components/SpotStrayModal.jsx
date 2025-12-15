import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "../utils/fixLeafletIcon";

const LocationPicker = ({ setLocation }) => {
  useMapEvents({
    click(e) {
      setLocation(e.latlng);
    },
  });
  return null;
};

const SpotStrayModal = ({ isOpen, onClose }) => {
  const [animal, setAnimal] = useState("Dog");
  const [customAnimal, setCustomAnimal] = useState("");
  const [location, setLocation] = useState(null);

  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      });
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 overflow-y-auto p-4">
      <div className="relative bg-white w-full sm:w-[90%] md:w-[600px] lg:w-[650px] rounded-2xl p-6 shadow-lg border border-[#FFD09B] max-h-[95vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-black text-xl lg:text-2xl"
        >
          ✖
        </button>

        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#8B4C2F] mb-4 text-center lg:text-left">
          🐾 Spot a Stray
        </h2>

        {/* Image Upload */}
        <div className="border-2 border-dashed border-[#FFD09B] p-4 sm:p-5 rounded-lg text-center mb-4 cursor-pointer hover:bg-[#FFF7E0]">
          📷 Click / Drag / Select image
          <input type="file" className="hidden" />
        </div>

        {/* Animal Type */}
        <label className="block text-sm sm:text-base font-medium text-[#8B4C2F] mb-1">
          Animal Type
        </label>
        <select
          className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5 mb-2"
          value={animal}
          onChange={(e) => setAnimal(e.target.value)}
        >
          <option>Dog</option>
          <option>Cat</option>
          <option>Cow</option>
          <option>Bird</option>
          <option>Other</option>
        </select>

        {animal === "Other" && (
          <input
            placeholder="Enter animal name"
            className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5 mb-3"
            value={customAnimal}
            onChange={(e) => setCustomAnimal(e.target.value)}
          />
        )}

        {/* Location Button */}
        <button
          onClick={getCurrentLocation}
          className="mb-3 w-full sm:w-auto bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] text-[#8B4C2F] px-4 py-2 rounded-lg"
        >
          📍 Use Current Location
        </button>

        {/* Map */}
        <div className="h-[250px] sm:h-[300px] lg:h-[350px] rounded-xl overflow-hidden border border-[#FFD09B] mb-3">
          <MapContainer
            center={[28.6139, 77.209]}
            zoom={13}
            className="h-full w-full"
          >
            <TileLayer
              attribution="© OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationPicker setLocation={setLocation} />
            {location && <Marker position={location} />}
          </MapContainer>
        </div>

        {location && (
          <p className="text-xs sm:text-sm text-gray-600 mb-3">
            📌 Lat: {location.lat.toFixed(4)} | Lng: {location.lng.toFixed(4)}
          </p>
        )}

        {/* Description */}
        <textarea
          placeholder="Description / condition"
          rows={3}
          className="w-full border border-[#FFD09B] rounded-lg p-2 sm:p-2.5 mb-4"
        />

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[#FFD09B] rounded-lg w-full sm:w-auto"
          >
            Cancel
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-[#FFD09B] to-[#FFB0B0] rounded-lg w-full sm:w-auto">
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SpotStrayModal;
