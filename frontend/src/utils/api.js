// frontend/src/utils/api.js

import { getToken } from "./auth";

const API_BASE_URL = "http://localhost:5000"; // adjust if needed

export const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "API error");
  }

  return res.json();
};
