// frontend/src/components/admin/AdminAdopters.jsx
import React, { useState, useEffect, useCallback } from "react";
import API_BASE_URL from "../../config/api";
const API = `${API_BASE_URL}/api/admin`;

const STATUS_STYLE = {
  Pending: "bg-yellow-100 text-yellow-700",
  Approved: "bg-green-100  text-green-700",
  Rejected: "bg-red-100    text-red-600",
};

const OUTCOME_STYLE = {
  Rescued: "bg-green-100  text-green-700",
  "Sent to NGO": "bg-purple-100 text-purple-700",
  "Put for Adoption": "bg-pink-100   text-pink-700",
};

function Avatar({ name, avatar, size = "w-9 h-9" }) {
  if (avatar)
    return (
      <img
        src={avatar}
        alt={name}
        className={`${size} rounded-full object-cover border border-gray-200 shrink-0`}
      />
    );
  const initials = (name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={`${size} rounded-full bg-gradient-to-br from-[#FFD09B] to-[#FFB0B0]
                    flex items-center justify-center text-white font-bold text-sm shrink-0`}
    >
      {initials}
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-t border-gray-50">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse w-24" />
        </td>
      ))}
    </tr>
  );
}

/* Detail drawer shown on row click */
function DetailDrawer({ adopter: a, onClose, onStatusChange }) {
  const [updating, setUpdating] = useState(false);
  const token = localStorage.getItem("token");

  const changeStatus = async (status) => {
    setUpdating(true);
    try {
      const res = await fetch(`${API}/adopters/${a.applicationId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      onStatusChange(a.applicationId, status);
    } catch (e) {
      alert("Failed: " + e.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex justify-end"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-bold text-gray-800 text-lg">
            Application Detail
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        {/* Animal */}
        <div className="flex gap-3 mb-5 bg-gray-50 rounded-xl p-3 border">
          {a.report.imageUrl && (
            <img
              src={a.report.imageUrl}
              alt={a.report.animalType}
              className="w-16 h-16 rounded-lg object-cover border shrink-0"
            />
          )}
          <div>
            <p className="font-bold text-gray-700 capitalize">
              {a.report.animalType}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              📍 {a.report.location}
            </p>
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLE[a.report.reportStatus] || "bg-gray-100 text-gray-600"}`}
              >
                {a.report.reportStatus}
              </span>
              {a.report.finalOutcome && (
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${OUTCOME_STYLE[a.report.finalOutcome] || "bg-gray-100 text-gray-600"}`}
                >
                  {a.report.finalOutcome}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Adopter */}
        <div className="flex items-center gap-3 mb-5 bg-gray-50 rounded-xl p-3 border">
          <Avatar
            name={a.adopter.name}
            avatar={a.adopter.avatar}
            size="w-12 h-12"
          />
          <div>
            <p className="font-semibold text-gray-700">{a.adopter.name}</p>
            <p className="text-xs text-gray-500">{a.adopter.email}</p>
            {a.adopter.joinedAt && (
              <p className="text-[11px] text-gray-400 mt-0.5">
                Member since{" "}
                {new Date(a.adopter.joinedAt).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        </div>

        {/* Application fields */}
        {[
          { label: "Phone", value: a.phone },
          { label: "Address", value: a.address },
          { label: "Reason to Adopt", value: a.reason },
          { label: "Experience with Pets", value: a.experience },
          { label: "Space Description", value: a.fullName ? a.fullName : null }, // placeholder guard
        ]
          .filter((f) => f.value)
          .map((f) => (
            <div key={f.label} className="mb-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
                {f.label}
              </p>
              <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-2.5 border">
                {f.value}
              </p>
            </div>
          ))}

        {a.reason && (
          <div className="mb-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
              Reason to Adopt
            </p>
            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-2.5 border">
              {a.reason}
            </p>
          </div>
        )}
        {a.experience && (
          <div className="mb-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
              Pet Experience
            </p>
            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-2.5 border">
              {a.experience}
            </p>
          </div>
        )}

        {/* Volunteer */}
        <div className="mb-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
            Lead Volunteer
          </p>
          <p className="text-sm text-gray-700">{a.report.volunteer}</p>
        </div>

        {/* Status control */}
        <div className="mt-auto pt-4 border-t">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">
            Update Application Status
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => changeStatus("Approved")}
              disabled={updating || a.status === "Approved"}
              className="flex-1 py-2 rounded-xl bg-green-500 text-white text-sm font-semibold
                         hover:bg-green-600 disabled:opacity-40 transition"
            >
              ✓ Approve
            </button>
            <button
              onClick={() => changeStatus("Rejected")}
              disabled={updating || a.status === "Rejected"}
              className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold
                         hover:bg-red-600 disabled:opacity-40 transition"
            >
              ✕ Reject
            </button>
            <button
              onClick={() => changeStatus("Pending")}
              disabled={updating || a.status === "Pending"}
              className="flex-1 py-2 rounded-xl bg-yellow-400 text-white text-sm font-semibold
                         hover:bg-yellow-500 disabled:opacity-40 transition"
            >
              ⟳ Pending
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminAdopters() {
  const [adopters, setAdopters] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null); // open drawer

  const token = localStorage.getItem("token");

  const fetchAdopters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set("search", search);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`${API}/adopters?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setAdopters(data.adopters || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (e) {
      console.error("AdminAdopters fetch:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, token]);

  useEffect(() => {
    fetchAdopters();
  }, [fetchAdopters]);
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const handleStatusChange = (applicationId, newStatus) => {
    setAdopters((prev) =>
      prev.map((a) =>
        a.applicationId === applicationId ? { ...a, status: newStatus } : a,
      ),
    );
    if (selected?.applicationId === applicationId) {
      setSelected((s) => ({ ...s, status: newStatus }));
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-bold text-gray-800 text-lg">All Adopters</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {total} adoption applications · click a row for full details
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Search adopter / animal…"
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
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 my-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            ⚠️ {error}
            <button
              onClick={fetchAdopters}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="bg-[#fdf8f7] text-left">
                {[
                  "Adopter",
                  "Animal",
                  "Location",
                  "Volunteer",
                  "Report Status",
                  "App Status",
                  "Submitted",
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
              ) : adopters.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-gray-400"
                  >
                    No adoption applications found
                  </td>
                </tr>
              ) : (
                adopters.map((a) => (
                  <tr
                    key={a.applicationId}
                    onClick={() => setSelected(a)}
                    className="border-t border-gray-50 hover:bg-pink-50/30 transition cursor-pointer"
                  >
                    {/* Adopter */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={a.adopter.name}
                          avatar={a.adopter.avatar}
                        />
                        <div>
                          <p className="font-semibold text-gray-700 leading-tight">
                            {a.adopter.name}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {a.adopter.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Animal */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {a.report.imageUrl && (
                          <img
                            src={a.report.imageUrl}
                            alt={a.report.animalType}
                            className="w-9 h-9 rounded-lg object-cover border shrink-0"
                          />
                        )}
                        <span className="font-medium text-gray-700 capitalize">
                          {a.report.animalType}
                        </span>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3 text-gray-500 text-xs max-w-[140px]">
                      <span className="line-clamp-2">{a.report.location}</span>
                    </td>

                    {/* Volunteer */}
                    <td className="px-4 py-3 text-gray-600 text-xs">
                      {a.report.volunteer}
                    </td>

                    {/* Report status */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit
                          ${STATUS_STYLE[a.report.reportStatus] || "bg-gray-100 text-gray-600"}`}
                        >
                          {a.report.reportStatus}
                        </span>
                        {a.report.finalOutcome && (
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full w-fit
                            ${OUTCOME_STYLE[a.report.finalOutcome] || "bg-gray-100 text-gray-500"}`}
                          >
                            {a.report.finalOutcome}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Application status */}
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full
                        ${STATUS_STYLE[a.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {a.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(a.submittedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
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
              Page {page} of {pages} · {total} applications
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

      {/* Detail drawer */}
      {selected && (
        <DetailDrawer
          adopter={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </>
  );
}
