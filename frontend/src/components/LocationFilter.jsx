// frontend/src/components/LocationFilter.jsx
import React, { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "volunteer_location_filter";

export default function LocationFilter({ onLocationChange, onClear }) {
  const [mode, setMode] = useState(null); // null | 'auto' | 'manual'
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [location, setLocation] = useState(null); // { lat, lng, address }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const panelRef = useRef(null);

  // Restore saved location on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setLocation(parsed);
        setAddress(parsed.address);
        setMode("manual");
        onLocationChange(parsed);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Close panel on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
        setSuggestions([]);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Nominatim autocomplete
  useEffect(() => {
    if (!address || mode !== "manual") {
      setSuggestions([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=5`,
          { headers: { "User-Agent": "PawConnect-App" } }
        );
        const data = await res.json();
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [address, mode]);

  const saveAndApply = (loc) => {
    setLocation(loc);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
    onLocationChange(loc);
    setOpen(false);
    setSuggestions([]);
  };

  const handleAutoLocate = () => {
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { "User-Agent": "PawConnect-App" } }
          );
          const data = await res.json();
          const addr = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          const loc = { lat, lng, address: addr };
          setAddress(addr);
          setMode("auto");
          saveAndApply(loc);
        } catch {
          const loc = { lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
          setAddress(loc.address);
          setMode("auto");
          saveAndApply(loc);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        setError("Could not get your location. Please allow location access.");
      }
    );
  };

  const handleSuggestionSelect = (item) => {
    const loc = {
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      address: item.display_name,
    };
    setAddress(item.display_name);
    setSuggestions([]);
    saveAndApply(loc);
  };

  const handleClear = () => {
    setLocation(null);
    setAddress("");
    setMode(null);
    setSuggestions([]);
    localStorage.removeItem(STORAGE_KEY);
    onClear();
    setOpen(false);
  };

  const shortAddress = location
    ? location.address.split(",").slice(0, 2).join(", ")
    : null;

  return (
    <div className="relative" ref={panelRef}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen((p) => !p)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
                    border transition whitespace-nowrap shrink-0
          ${location
            ? "bg-orange-600 text-white border-orange-600 shadow-sm"
            : "bg-white text-gray-600 border-gray-200 hover:bg-orange-50"}`}
      >
        <span>📍</span>
        <span className="max-w-[140px] truncate">
          {shortAddress ? shortAddress : "Filter by Location"}
        </span>
        {location && (
          <span
            onClick={(e) => { e.stopPropagation(); handleClear(); }}
            className="ml-1 text-white/80 hover:text-white font-bold leading-none"
            title="Clear location"
          >
            ✕
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 w-80 bg-white rounded-2xl shadow-2xl
                        border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 bg-gray-50">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
              Sort cases by distance from
            </p>
          </div>

          {/* Auto locate */}
          <div className="px-4 py-3 border-b border-gray-50">
            <button
              onClick={handleAutoLocate}
              disabled={loading}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                         bg-orange-50 hover:bg-orange-100 text-orange-700
                         font-semibold text-sm transition disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-base">⏳</span>
                  Detecting location…
                </>
              ) : (
                <>
                  <span className="text-base">🎯</span>
                  Use my current location
                </>
              )}
            </button>
            {error && (
              <p className="text-xs text-red-500 mt-1.5 px-1">{error}</p>
            )}
          </div>

          {/* Manual entry */}
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 mb-2">
              Or enter a location manually
            </p>
            <div className="relative">
              <input
                type="text"
                placeholder="Search area, landmark, city…"
                value={address}
                onChange={(e) => { setAddress(e.target.value); setMode("manual"); }}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-orange-300 bg-gray-50"
                autoFocus
              />
              {address && (
                <button
                  onClick={() => { setAddress(""); setSuggestions([]); }}
                  className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 text-sm"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <ul className="mt-1 border border-gray-100 rounded-xl overflow-hidden shadow-sm max-h-48 overflow-y-auto">
                {suggestions.map((item, i) => (
                  <li
                    key={i}
                    onClick={() => handleSuggestionSelect(item)}
                    className="px-3 py-2.5 text-sm cursor-pointer hover:bg-orange-50 text-gray-700
                               border-b border-gray-50 last:border-0 transition-colors"
                  >
                    <span className="text-orange-500 mr-1.5">📍</span>
                    {item.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Active location display */}
          {location && (
            <div className="px-4 py-3 border-t border-gray-50 bg-green-50">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-green-700 mb-0.5">
                    ✓ Sorting from:
                  </p>
                  <p className="text-xs text-green-600 truncate">
                    {location.address.split(",").slice(0, 3).join(", ")}
                  </p>
                </div>
                <button
                  onClick={handleClear}
                  className="text-xs text-red-500 font-semibold hover:text-red-700 shrink-0"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}