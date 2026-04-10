// frontend/src/hooks/useAdminData.js
import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:5000/api/admin";

const fetcher = async (endpoint) => {
  const token = localStorage.getItem("token"); // read fresh each time
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Failed: ${endpoint} (${res.status})`);
  }
  return res.json();
};

export function useAdminData() {
  const [stats, setStats]                   = useState(null);
  const [recentAdoptions, setRecentAdoptions] = useState([]);
  const [activityFeed, setActivityFeed]     = useState([]);
  const [chartData, setChartData]           = useState(null);
  const [animalBreakdown, setAnimalBreakdown] = useState(null);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, ra, af, cd, ab] = await Promise.all([
        fetcher("/stats"),
        fetcher("/recent-adoptions"),
        fetcher("/activity-feed"),
        fetcher("/monthly-chart"),
        fetcher("/animal-breakdown"),
      ]);
      setStats(s);
      setRecentAdoptions(ra);
      setActivityFeed(af);
      setChartData(cd);
      setAnimalBreakdown(ab);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    stats,
    recentAdoptions,
    activityFeed,
    chartData,
    animalBreakdown,
    loading,
    error,
    refetch: fetchAll,
  };
}