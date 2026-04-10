// frontend/src/components/admin/AdminRecentAdoptions.jsx
import React from "react";

const STATUS_CLASSES = {
  Approved: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Rejected: "bg-red-100 text-red-600",
};

function SkeletonRow() {
  return (
    <tr className="border-t border-gray-50">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <td key={i} className="px-5 py-3.5">
          <div className="h-4 bg-gray-100 rounded animate-pulse w-24" />
        </td>
      ))}
    </tr>
  );
}

export default function AdminRecentAdoptions({ data, loading }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm col-span-1 md:col-span-2 overflow-hidden">
      <div className="flex justify-between items-center px-5 py-4 border-b border-gray-50">
        <div>
          <h3 className="font-bold text-gray-700">Recent Adoption Requests</h3>
          <p className="text-xs text-gray-400">Last 5 submissions</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="bg-[#fdf8f7] text-left">
              {["ID", "Animal", "Adopter", "Volunteer", "Status", "Date"].map((h) => (
                <th key={h} className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? [1, 2, 3, 4, 5].map((i) => <SkeletonRow key={i} />)
              : data.length === 0
              ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-400 text-sm">
                    No adoption requests yet
                  </td>
                </tr>
              )
              : data.map((row, i) => (
                  <tr
                    key={i}
                    className="border-t border-gray-50 hover:bg-pink-50/40 transition cursor-pointer"
                  >
                    <td className="px-5 py-3.5 text-xs font-mono text-gray-400">{row.id}</td>
                    <td className="px-5 py-3.5 font-semibold text-gray-700 capitalize">{row.animal}</td>
                    <td className="px-5 py-3.5 text-gray-600">{row.adopter}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{row.volunteer}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_CLASSES[row.status] || "bg-gray-100 text-gray-600"}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{row.date}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}