import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

/* Fix default marker icon */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const LocationPicker = ({ setLocation }) => {
  const [position, setPosition] = useState(null);
  const [manualAddress, setManualAddress] = useState("");
  const [loading, setLoading] = useState(false);

  /* Handle map click */
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        reverseGeocode(lat, lng);
      },
    });
    return position ? <Marker position={position} /> : null;
  };

  /* Reverse Geocode */
  const reverseGeocode = async (lat, lng) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    const data = await res.json();

    setLocation({
      lat,
      lng,
      address: data.display_name,
    });
  };

  /* Forward Geocode (manual input) */
  const searchAddress = async () => {
    if (!manualAddress) return;
    setLoading(true);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${manualAddress}`
    );
    const data = await res.json();

    if (data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lng = parseFloat(data[0].lon);
      setPosition([lat, lng]);

      setLocation({
        lat,
        lng,
        address: data[0].display_name,
      });
    }

    setLoading(false);
  };

  /* Current Location */
  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setPosition([lat, lng]);
      reverseGeocode(lat, lng);
    });
  };

  return (
    <div className="space-y-3">
      {/* Manual input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter area / landmark / city"
          value={manualAddress}
          onChange={(e) => setManualAddress(e.target.value)}
          className="flex-1 border border-[#FFD09B] rounded-lg p-2 focus:ring-2 focus:ring-[#FFB0B0]"
        />
        <button
          type="button"
          onClick={searchAddress}
          className="px-3 rounded-lg bg-[#FFD09B] text-[#8B4C2F]"
        >
          {loading ? "..." : "Search"}
        </button>
      </div>

      {/* Current Location */}
      <button
        type="button"
        onClick={getCurrentLocation}
        className="text-sm text-[#8B4C2F] underline"
      >
        📍 Use current location
      </button>

      {/* Map */}
      <MapContainer
        center={[28.6139, 77.209]}
        zoom={13}
        className="h-64 w-full rounded-lg"
      >
        <TileLayer
          attribution="© OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker />
      </MapContainer>
    </div>
  );
};

export default LocationPicker;
