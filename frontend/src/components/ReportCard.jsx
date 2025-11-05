import React from "react";

const statusColors = {
  Pending: "bg-yellow-200 text-yellow-700",
  "In Progress": "bg-orange-200 text-orange-700",
  Rescued: "bg-green-200 text-green-700",
  Adopted: "bg-blue-200 text-blue-700",
};

const ReportCard = ({ report, onViewTimeline }) => {
  return (
    <div
      className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition-all cursor-pointer"
      onClick={() => onViewTimeline(report)}
    >
      <img
        src={report.imageUrl}
        alt={report.animalType}
        className="rounded-lg w-full h-48 object-cover mb-3"
      />
      <div className="flex justify-between items-center">
        <span className={`px-3 py-1 rounded-full text-sm ${statusColors[report.status]}`}>
          {report.status}
        </span>
        <span className="text-sm text-gray-500">
          {new Date(report.createdAt).toLocaleDateString()}
        </span>
      </div>
      <p className="mt-2 text-gray-800 font-medium">{report.description}</p>
    </div>
  );
};

export default ReportCard;
