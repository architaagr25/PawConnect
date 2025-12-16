

import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* Fix Leaflet marker icons */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* Force map to recenter */
const MapUpdater = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, 15);
    }
  }, [position, map]);
  return null;
};

/* Handle map click */
const MapClickHandler = ({ setPosition, setAddress, onChange }) => {
  useMapEvents({
    async click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      setPosition([lat, lng]);

      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { "User-Agent": "PawConnect-App" } }
      );
      const data = await res.json();
      const address = data.display_name || "";

      setAddress(address);
      onChange({ lat, lng, address });
    },
  });
  return null;
};

const LocationPicker = ({ onChange }) => {
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  /* Autosuggest */
  useEffect(() => {
    if (!address) {
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${address}&limit=5`,
        { headers: { "User-Agent": "PawConnect-App" } }
      );
      const data = await res.json();
      setSuggestions(data);
    }, 400);

    return () => clearTimeout(timeout);
  }, [address]);

  /* Select suggestion */
  const selectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);

    setPosition([lat, lng]);
    setAddress(item.display_name);
    setSuggestions([]);
    onChange({ lat, lng, address: item.display_name });
  };

  /* Current location */
  const useCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setPosition([lat, lng]);

      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { "User-Agent": "PawConnect-App" } }
      );
      const data = await res.json();
      const addr = data.display_name || "";

      setAddress(addr);
      onChange({ lat, lng, address: addr });
    });
  };

  return (
    <div className="space-y-3">
      {/* Address input */}
      <div className="relative">
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter area / landmark"
          className="w-full border border-[#FFD09B] rounded-lg p-2 focus:ring-2 focus:ring-[#FFB0B0]"
        />

        {suggestions.length > 0 && (
          <ul className="absolute z-50 bg-white w-full border border-[#FFD09B] rounded-b-lg max-h-48 overflow-y-auto">
            {suggestions.map((item, idx) => (
              <li
                key={idx}
                onClick={() => selectSuggestion(item)}
                className="p-2 text-sm cursor-pointer hover:bg-[#FFF7D1]"
              >
                {item.display_name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Current location */}
      <button
        type="button"
        onClick={useCurrentLocation}
        className="text-sm text-[#8B4C2F] underline"
      >
        📍 Use current location
      </button>

      {/* Map */}
      <div className="h-64 rounded-lg overflow-hidden border border-[#FFD09B]">
        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={5}
          className="h-full w-full"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapUpdater position={position} />
          <MapClickHandler
            setPosition={setPosition}
            setAddress={setAddress}
            onChange={onChange}
          />
          {position && <Marker position={position} />}
        </MapContainer>
      </div>
    </div>
  );
};

export default LocationPicker;