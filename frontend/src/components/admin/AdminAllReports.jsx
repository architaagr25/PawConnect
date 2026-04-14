// frontend/src/components/admin/AdminAllReports.jsx
import React, { useState, useEffect, useCallback } from "react";

import API_BASE_URL from "../../config/api";
const API = `${API_BASE_URL}/api/admin`;
const STATUS_BADGE = {
  Pending: "bg-yellow-100 text-yellow-700",
  Assigned: "bg-blue-100   text-blue-700",
  Rescued: "bg-green-100  text-green-700",
};

const OUTCOME_BADGE = {
  Rescued: "bg-green-100  text-green-700",
  "Sent to NGO": "bg-purple-100 text-purple-700",
  "Put for Adoption": "bg-pink-100   text-pink-700",
};

function SkeletonRow() {
  return (
    <tr className="border-t border-gray-50">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse w-20" />
        </td>
      ))}
    </tr>
  );
}

export default function AdminAllReports() {
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [outcome, setOutcome] = useState("all");
  const [deleting, setDeleting] = useState(null); // id being deleted
  const [confirm, setConfirm] = useState(null); // id awaiting confirmation

  const token = localStorage.getItem("token");

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set("search", search);
      if (status !== "all") params.set("status", status);
      if (outcome !== "all") params.set("outcome", outcome);

      const res = await fetch(`${API}/all-reports?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setReports(data.reports || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, outcome, token]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  /* reset to page 1 when filters change */
  useEffect(() => {
    setPage(1);
  }, [search, status, outcome]);

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      const res = await fetch(`${API}/reports/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      setConfirm(null);
      fetchReports();
    } catch (e) {
      alert("Failed to delete: " + e.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* Header + filters */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">All Reports</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {total} total records in the system
            </p>
          </div>

          {/* Filters row */}
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Search animal / location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-pink-200 w-48"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-pink-200"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="Rescued">Rescued</option>
            </select>

            <select
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-pink-200"
            >
              <option value="all">All Outcomes</option>
              <option value="Rescued">Rescued</option>
              <option value="Sent to NGO">Sent to NGO</option>
              <option value="Put for Adoption">Put for Adoption</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="bg-[#fdf8f7] text-left">
              {[
                "Image",
                "Animal",
                "Reported By",
                "Location",
                "Status",
                "Outcome",
                "Action",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1, 2, 3, 4, 5].map((i) => <SkeletonRow key={i} />)
            ) : reports.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-gray-400"
                >
                  No reports found
                </td>
              </tr>
            ) : (
              reports.map((r) => (
                <tr
                  key={r._id}
                  className="border-t border-gray-50 hover:bg-pink-50/30 transition"
                >
                  {/* Image */}
                  <td className="px-4 py-3">
                    <img
                      src={r.imageUrl || "/placeholder.jpg"}
                      alt={r.animalType}
                      className="w-12 h-12 rounded-lg object-cover border border-gray-100"
                    />
                  </td>

                  {/* Animal */}
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-700 capitalize">
                      {r.animalType}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {new Date(r.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </td>

                  {/* Reported by */}
                  <td className="px-4 py-3 text-gray-600">
                    <p>{r.citizenId?.name || "Unknown"}</p>
                    <p className="text-[11px] text-gray-400">
                      {r.citizenId?.email || ""}
                    </p>
                  </td>

                  {/* Location */}
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-[160px]">
                    <span className="line-clamp-2">
                      {r.location?.address || "—"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full
                                      ${STATUS_BADGE[r.status] || "bg-gray-100 text-gray-600"}`}
                    >
                      {r.status}
                    </span>
                  </td>

                  {/* Outcome */}
                  <td className="px-4 py-3">
                    {r.finalOutcome ? (
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full
                                          ${OUTCOME_BADGE[r.finalOutcome] || "bg-gray-100 text-gray-600"}`}
                      >
                        {r.finalOutcome}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </td>

                  {/* Delete */}
                  <td className="px-4 py-3">
                    {confirm === r._id ? (
                      <div className="flex gap-1.5 items-center">
                        <button
                          onClick={() => handleDelete(r._id)}
                          disabled={deleting === r._id}
                          className="text-xs bg-red-500 text-white px-2.5 py-1 rounded-lg
                                     hover:bg-red-600 disabled:opacity-50 font-semibold"
                        >
                          {deleting === r._id ? "…" : "Yes, delete"}
                        </button>
                        <button
                          onClick={() => setConfirm(null)}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg hover:bg-gray-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirm(r._id)}
                        className="text-xs bg-red-50 text-red-500 border border-red-200
                                   px-3 py-1.5 rounded-lg hover:bg-red-100 font-semibold transition"
                      >
                        🗑 Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="px-5 py-3 border-t border-gray-50 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Page {page} of {pages} · {total} records
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200
                         hover:bg-gray-50 disabled:opacity-40"
            >
              ← Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200
                         hover:bg-gray-50 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
