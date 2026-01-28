import React, { useEffect, useState } from "react";
import VolunteerReportDetailsModal from "../components/VolunteerReportDetailsModal";

export default function VolunteerDashboard() {
  const [reports, setReports] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selected, setSelected] = useState(null);

  const [animalFilter, setAnimalFilter] = useState("All");
  const [sortType, setSortType] = useState("Newest");

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("http://localhost:5000/api/reports/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      const enriched = data.map((r) => ({
        ...r,
        severity: r.severity || "Medium",
        distance: r.distance || (Math.random() * 5 + 1).toFixed(1),
        timeAgo: new Date(r.createdAt).toLocaleString(),
      }));

      setReports(enriched);
      setFiltered(enriched);
    } catch (err) {
      console.error("Volunteer fetch error", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    let temp = [...reports];

    if (animalFilter !== "All") {
      temp = temp.filter(
        (r) => r.animalType?.toLowerCase() === animalFilter.toLowerCase(),
      );
    }

    if (sortType === "Newest") {
      temp.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFiltered(temp);
  }, [animalFilter, sortType, reports]);

  return (
    <div className="p-6 max-w-7xl mx-auto bg-[#FFF6F6]">
      <h2 className="text-4xl font-extrabold text-[#a54403] mb-1">
        Volunteer Dashboard 🐾
      </h2>

      <p className="text-sm text-[#6b4f3b]">
        {filtered.length} animals need your help
      </p>

      <div className="mt-5 flex gap-4">
        <select
          value={animalFilter}
          onChange={(e) => setAnimalFilter(e.target.value)}
        >
          <option>All</option>
          <option>Dog</option>
          <option>Cat</option>
          <option>Cow</option>
          <option>Bird</option>
        </select>

        <select value={sortType} onChange={(e) => setSortType(e.target.value)}>
          <option value="Newest">Newest</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {filtered.map((r) => (
          <div
            key={r.id}
            onClick={() => setSelected(r)}
            className="rounded-xl shadow bg-white cursor-pointer"
          >
            <img src={r.imageUrl} className="h-52 w-full object-cover" />

            <div className="p-3">
              <p className="font-semibold capitalize">{r.animalType}</p>
              <p className="text-xs text-gray-500">{r.location?.address}</p>
              <p className="text-xs mt-1">{r.status}</p>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <VolunteerReportDetailsModal
          report={selected}
          onClose={() => {
            setSelected(null);
            fetchReports(); // 🔄 refresh after assignment
          }}
        />
      )}
    </div>
  );
}
