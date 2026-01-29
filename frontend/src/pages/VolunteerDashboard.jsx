import React, { useEffect, useState } from "react";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";

export default function VolunteerDashboard() {
  const [reports, setReports] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selected, setSelected] = useState(null);

  const [animalFilter, setAnimalFilter] = useState("All");
  const [sortType, setSortType] = useState("Newest");

  useEffect(() => {
    fetchReports();
  }, []);

  async function fetchReports() {
    try {
      const res = await fetch("http://localhost:5000/api/reports/all");

      if (!res.ok) {
        console.error("❌ API failed:", res.status);
        return;
      }

      const data = await res.json();
      console.log("VOLUNTEER REPORTS:", data);

      const enriched = data.map((r) => ({
        ...r,
        severity: r.severity || "Medium",
        distance: r.distance || (Math.random() * 5 + 1).toFixed(1),
        timeAgo: r.createdAt
          ? new Date(r.createdAt).toLocaleString()
          : "Just now",
        helpingCount: r.helpingCount || Math.floor(Math.random() * 5 + 1),
      }));

      setReports(enriched);
      setFiltered(enriched);
    } catch (err) {
      console.error("❌ Fetch error:", err);
    }
  }

  // FILTER + SORT
  useEffect(() => {
    let temp = [...reports];

    if (animalFilter !== "All") {
      temp = temp.filter(
        (r) => r.animalType?.toLowerCase() === animalFilter.toLowerCase()
      );
    }

    if (sortType === "Newest") {
      temp.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortType === "Severe") {
      const order = { High: 3, Medium: 2, Low: 1 };
      temp.sort((a, b) => (order[b.severity] || 0) - (order[a.severity] || 0));
    } else if (sortType === "Nearest") {
      temp.sort((a, b) => a.distance - b.distance);
    }

    setFiltered(temp);
  }, [animalFilter, sortType, reports]);

  return (
    <div className="p-6 max-w-7xl mx-auto bg-[#FFF6F6]">

      {/* 🔥 More attractive heading */}
      <h2 className="text-4xl font-extrabold pb-2 flex items-center gap-3 text-[#a54403] tracking-wide ">
        <span className="drop-shadow">Volunteer Dashboard🐾 </span>
      </h2>

      <p className="text-[#6b4f3b] -mt-1 text-sm">
        {filtered.length} animals need your help in your area
      </p>

      {/* FILTERS */}
      <div className="mt-5 flex gap-4">

        {/* Animal Filter */}
        <select
          value={animalFilter}
          onChange={(e) => setAnimalFilter(e.target.value)}
          className="px-4 py-2 rounded-xl bg-[#f4e9dc] text-[#5a3a2e] border border-[#d7c3a7] shadow-sm hover:bg-[#efe2d1] transition"
        >
          <option>All</option>
          <option>Dog</option>
          <option>Cat</option>
          <option>Cow</option>
          <option>Bird</option>
          <option>Other</option>
        </select>

        {/* Sort Filter */}
        <select
          value={sortType}
          onChange={(e) => setSortType(e.target.value)}
          className="px-4 py-2 rounded-xl bg-[#f4e9dc] text-[#5a3a2e] border border-[#d7c3a7] shadow-sm hover:bg-[#efe2d1] transition"
        >
          <option value="Newest">Newest First</option>
          <option value="Severe">Highly Severe</option>
          <option value="Nearest">Nearest</option>
        </select>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-7">
        {filtered.map((r) => (
          <div
            key={r._id}
            onClick={() => setSelected(r)}
            className="rounded-xl overflow-hidden shadow-md hover:shadow-xl cursor-pointer bg-white border border-[#ecdcc4] transition"
          >
            <div className="relative">
              <img
                src={r.imageUrl}
                className="h-52 w-full object-cover"
                alt=""
              />

              <div className="absolute top-3 left-3 flex gap-2">
                <span className="px-3 py-1 bg-[#c96f2c]/80 text-white text-xs rounded-full">
                  {r.severity}
                </span>
                <span className="px-3 py-1 bg-black/40 text-white text-xs rounded-full">
                  {r.status}
                </span>
              </div>
            </div>

            <div className="p-3">
              <div className="flex justify-between">
                <span className="text-[#6b4f3b] text-sm capitalize">
                  {r.animalType}
                </span>
                <span className="text-[#8a7766] text-xs">{r.distance} km</span>
              </div>

              <p className="text-sm font-medium mt-1 truncate text-[#5a3a2e]">
                {r.location?.address}
              </p>

              <p className="text-xs text-gray-500 mt-1">{r.timeAgo}</p>

              <p className="text-xs text-[#c96f2c] mt-2">
                {r.helpingCount} helping
              </p>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <VolunteerReportDetailsModal
          report={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
