// frontend/src/components/admin/AdminCharts.jsx
import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);

const lineOptions = {
  responsive: true,
  plugins: {
    legend: { position: "top", labels: { font: { family: "Nunito", size: 12 }, color: "#666" } },
    tooltip: { mode: "index", intersect: false },
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: "Nunito" } } },
    y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { font: { family: "Nunito" } }, beginAtZero: true },
  },
};

const doughnutOptions = {
  responsive: true,
  cutout: "60%",
  plugins: {
    legend: {
      display: true,
      position: "bottom",
      labels: { font: { family: "Nunito", size: 11 }, color: "#555", padding: 10, boxWidth: 12 },
    },
    tooltip: { enabled: true },
  },
};

function ChartSkeleton({ height = "h-64" }) {
  return (
    <div className={`${height} rounded-xl bg-gray-100 animate-pulse flex items-center justify-center`}>
      <span className="text-gray-300 text-sm">Loading chart...</span>
    </div>
  );
}

export default function AdminCharts({ chartData, animalBreakdown, loading }) {
  const chartsRef = useRef(null);

  useEffect(() => {
    if (!loading && chartsRef.current) {
      gsap.fromTo(
        chartsRef.current,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.3 }
      );
    }
  }, [loading]);

  const lineChartData = chartData
    ? {
        labels: chartData.labels,
        datasets: [
          {
            label: "Adoptions",
            data: chartData.adoptions,
            borderColor: "#e86a78",
            backgroundColor: "rgba(232,106,120,0.12)",
            borderWidth: 2.5,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: "#e86a78",
            fill: true,
          },
          {
            label: "Reports",
            data: chartData.requests,
            borderColor: "#7aaddc",
            backgroundColor: "rgba(122,173,220,0.08)",
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: "#7aaddc",
            fill: true,
          },
        ],
      }
    : null;

  const pieChartData = animalBreakdown
    ? {
        labels: animalBreakdown.labels,
        datasets: [
          {
            data: animalBreakdown.data,
            backgroundColor: animalBreakdown.colors,
            borderColor: "#fff",
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      }
    : null;

  return (
    <div ref={chartsRef} className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
      {/* Line Chart */}
      <div className="bg-white rounded-2xl shadow-sm p-5 col-span-1 md:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-bold text-gray-700">Monthly Adoptions & Reports</h3>
            <p className="text-xs text-gray-400">Full year overview · {new Date().getFullYear()}</p>
          </div>
          <span className="text-xs bg-pink-50 text-pink-500 font-semibold px-3 py-1 rounded-full border border-pink-100">
            This Year
          </span>
        </div>
        {loading || !lineChartData ? (
          <ChartSkeleton height="h-64" />
        ) : (
          <Line data={lineChartData} options={lineOptions} />
        )}
      </div>

      {/* Doughnut Chart */}
      <div className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
        <div className="mb-4">
          <h3 className="font-bold text-gray-700">Animal Categories</h3>
          <p className="text-xs text-gray-400">Current shelter breakdown</p>
        </div>
        <div className="flex-1 flex items-center justify-center">
          {loading || !pieChartData ? (
            <ChartSkeleton height="h-48" />
          ) : animalBreakdown.data.length === 0 ? (
            <p className="text-gray-400 text-sm">No data yet</p>
          ) : (
            <Doughnut data={pieChartData} options={doughnutOptions} />
          )}
        </div>
      </div>
    </div>
  );
}