// utils/enrichReport.js
export function enrichReport(report) {
  const randomDistance = (Math.random() * (3 - 0.4) + 0.4).toFixed(1); // km
  const helpingCount = Math.floor(Math.random() * 4) + 1;

  const statusToSeverity = {
    Pending: "Critical",
    Assigned: "Moderate",
    Rescued: "Safe",
  };

  const created = new Date(report.createdAt);
  const diffMinutes = Math.floor((Date.now() - created) / 60000);

  let timeAgo = "";
  if (diffMinutes < 1) timeAgo = "just now";
  else if (diffMinutes < 60) timeAgo = `${diffMinutes} min ago`;
  else timeAgo = `${Math.floor(diffMinutes / 60)} hours ago`;

  return {
    ...report,
    severity: statusToSeverity[report.status] || "Critical",
    distance: randomDistance,
    helpingCount,
    timeAgo,
  };
}
