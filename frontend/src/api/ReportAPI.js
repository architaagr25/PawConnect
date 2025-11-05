const API_URL = "http://localhost:5000/api/reports";

export const createReport = async (data) => {
  const res = await fetch(`${API_URL}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getReportsByCitizen = async (id) => {
  const res = await fetch(`${API_URL}/by-citizen/${id}`);
  return res.json();
};
