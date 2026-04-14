// frontend/src/components/admin/AdminVolunteers.jsx
import React, { useState, useEffect, useCallback } from "react";

import API_BASE_URL from "../../config/api";
const API = `${API_BASE_URL}/api/admin`;

function Avatar({ name, avatar, size = "w-9 h-9" }) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`${size} rounded-full object-cover border border-gray-200 shrink-0`}
      />
    );
  }
  const initials = (name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={`${size} rounded-full bg-gradient-to-br from-[#FFB0B0] to-[#FFD09B]
                  flex items-center justify-center text-white font-bold text-sm shrink-0`}
    >
      {initials}
    </div>
  );
}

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

export default function AdminVolunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionId, setActionId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { id, action }

  const token = localStorage.getItem("token");

  const fetchVolunteers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set("search", search);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`${API}/volunteers?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      setVolunteers(data.volunteers || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (e) {
      console.error("AdminVolunteers fetch:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, token]);

  useEffect(() => {
    fetchVolunteers();
  }, [fetchVolunteers]);
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const handleAction = async (id, action) => {
    setActionId(id);
    try {
      const res = await fetch(`${API}/volunteers/${id}/${action}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Action failed");
      setConfirm(null);
      fetchVolunteers();
    } catch (e) {
      alert("Failed: " + e.message);
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-800 text-lg">All Volunteers</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {total} volunteers (role-assigned + report-activity based)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Search name / email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-pink-200 w-48"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-pink-200"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 my-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          ⚠️ {error}
          <button
            onClick={fetchVolunteers}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[780px]">
          <thead>
            <tr className="bg-[#fdf8f7] text-left">
              {[
                "Volunteer",
                "Email",
                "Role in DB",
                "Cases",
                "Active",
                "Completed",
                "Status",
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
            ) : volunteers.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-gray-400"
                >
                  No volunteers found
                </td>
              </tr>
            ) : (
              volunteers.map((v) => (
                <tr
                  key={v._id}
                  className={`border-t border-gray-50 transition
                    ${v.isBlocked ? "bg-red-50/40" : "hover:bg-pink-50/20"}`}
                >
                  {/* Name */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={v.name} avatar={v.avatar} />
                      <div>
                        <p className="font-semibold text-gray-700 leading-tight">
                          {v.name}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          Joined{" "}
                          {new Date(v.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-4 py-3 text-gray-500 text-xs">{v.email}</td>

                  {/* Role stored in DB */}
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full
                      ${
                        v.role === "Volunteer" || v.role === "volunteer"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      {v.role || "no role"}
                    </span>
                  </td>

                  {/* Cases */}
                  <td className="px-4 py-3 text-center font-bold text-gray-700">
                    {v.totalCases}
                  </td>

                  {/* Active */}
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`font-semibold ${v.activeCases > 0 ? "text-blue-500" : "text-gray-300"}`}
                    >
                      {v.activeCases}
                    </span>
                  </td>

                  {/* Completed */}
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`font-semibold ${v.completedCases > 0 ? "text-green-500" : "text-gray-300"}`}
                    >
                      {v.completedCases}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    {v.isBlocked ? (
                      <div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-600">
                          🚫 Blocked
                        </span>
                        {v.blockedAt && (
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {new Date(v.blockedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
                        ✓ Active
                      </span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="px-4 py-3">
                    {confirm?.id === v._id ? (
                      <div className="flex gap-1.5 items-center flex-wrap">
                        <span className="text-xs text-gray-500">
                          {confirm.action === "block" ? "Block?" : "Unblock?"}
                        </span>
                        <button
                          onClick={() => handleAction(v._id, confirm.action)}
                          disabled={actionId === v._id}
                          className={`text-xs px-2.5 py-1 rounded-lg font-semibold text-white disabled:opacity-50
                            ${
                              confirm.action === "block"
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-green-500 hover:bg-green-600"
                            }`}
                        >
                          {actionId === v._id ? "…" : "Yes"}
                        </button>
                        <button
                          onClick={() => setConfirm(null)}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg hover:bg-gray-200"
                        >
                          No
                        </button>
                      </div>
                    ) : v.isBlocked ? (
                      <button
                        onClick={() =>
                          setConfirm({ id: v._id, action: "unblock" })
                        }
                        className="text-xs bg-green-50 text-green-600 border border-green-200
                                   px-3 py-1.5 rounded-lg hover:bg-green-100 font-semibold transition"
                      >
                        ✓ Unblock
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          setConfirm({ id: v._id, action: "block" })
                        }
                        className="text-xs bg-red-50 text-red-500 border border-red-200
                                   px-3 py-1.5 rounded-lg hover:bg-red-100 font-semibold transition"
                      >
                        🚫 Block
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
            Page {page} of {pages} · {total} volunteers
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
            >
              ← Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
