// frontend/src/components/admin/AdminNotifications.jsx
import React, { useState, useEffect, useCallback } from "react";

import API_BASE_URL from "../../config/api";
const API = `${API_BASE_URL}/api/admin`;

const TYPE_STYLE = {
  urgent: { bg: "bg-red-50", border: "border-red-200", dot: "bg-red-500" },
  success: {
    bg: "bg-green-50",
    border: "border-green-200",
    dot: "bg-green-500",
  },
  adoption: { bg: "bg-pink-50", border: "border-pink-200", dot: "bg-pink-500" },
  report: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-400",
  },
  blocked: { bg: "bg-gray-50", border: "border-gray-200", dot: "bg-gray-500" },
  user: { bg: "bg-blue-50", border: "border-blue-200", dot: "bg-blue-400" },
};

const CATEGORY_LABELS = {
  all: "All",
  adoptions: "Adoptions",
  reports: "Reports",
  users: "Users",
};

function SkeletonNote() {
  return (
    <div className="flex gap-3 p-4 border-b border-gray-50 animate-pulse">
      <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-1/4" />
      </div>
    </div>
  );
}

export default function AdminNotifications({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("all");
  const [pendingCount, setPendingCount] = useState(0);
  const [read, setRead] = useState(() => {
    try {
      return new Set(
        JSON.parse(localStorage.getItem("admin_read_notifs") || "[]"),
      );
    } catch {
      return new Set();
    }
  });

  const token = localStorage.getItem("token");

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setNotifications(data.notifications || []);
      setPendingCount(data.pendingCount || 0);
    } catch (e) {
      console.error("AdminNotifications:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markRead = (id) => {
    setRead((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem("admin_read_notifs", JSON.stringify([...next]));
      return next;
    });
  };

  const markAllRead = () => {
    const ids = notifications.map((n) => n.id);
    setRead((prev) => {
      const next = new Set([...prev, ...ids]);
      localStorage.setItem("admin_read_notifs", JSON.stringify([...next]));
      return next;
    });
  };

  const filtered =
    category === "all"
      ? notifications
      : notifications.filter((n) => n.category === category);

  const unreadCount = notifications.filter((n) => !read.has(n.id)).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-800 text-lg">Notifications</h3>
            {unreadCount > 0 && (
              <span
                className="bg-pink-500 text-white text-[10px] font-bold
                               px-2 py-0.5 rounded-full"
              >
                {unreadCount} new
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Last 30 days · {notifications.length} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="text-xs text-pink-500 font-semibold hover:underline"
          >
            Mark all read
          </button>
          <button
            onClick={fetchNotifications}
            className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
          >
            ↻
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-lg font-bold ml-1"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Pending badge */}
      {pendingCount > 0 && (
        <div
          className="mx-5 my-3 p-3 bg-red-50 border border-red-200 rounded-xl
                        flex items-center gap-3 shrink-0"
        >
          <span className="text-xl">📋</span>
          <div>
            <p className="text-sm font-bold text-red-700">
              {pendingCount} Pending Adoption Application
              {pendingCount > 1 ? "s" : ""}
            </p>
            <p className="text-xs text-red-500">Require your review</p>
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="px-5 py-3 flex gap-2 flex-wrap border-b border-gray-50 shrink-0">
        {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
          <button
            key={k}
            onClick={() => setCategory(k)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition
              ${
                category === k
                  ? "bg-pink-500 text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-pink-50 hover:text-pink-500"
              }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 my-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm shrink-0">
          ⚠️ {error}
          <button
            onClick={fetchNotifications}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          [1, 2, 3, 4, 5, 6].map((i) => <SkeletonNote key={i} />)
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <span className="text-4xl mb-3">🔔</span>
            <p className="font-semibold">No notifications</p>
            <p className="text-sm mt-1">You're all caught up!</p>
          </div>
        ) : (
          filtered.map((n) => {
            const style = TYPE_STYLE[n.type] || TYPE_STYLE.user;
            const isUnread = !read.has(n.id);
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`flex gap-3 px-5 py-4 border-b border-gray-50 cursor-pointer
                            transition-colors hover:bg-gray-50
                            ${isUnread ? "bg-pink-50/40" : ""}`}
              >
                {/* Icon circle */}
                <div
                  className={`w-10 h-10 rounded-full ${style.bg} border ${style.border}
                                 flex items-center justify-center text-lg shrink-0 mt-0.5`}
                >
                  {n.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm leading-snug ${isUnread ? "font-bold text-gray-800" : "font-semibold text-gray-700"}`}
                    >
                      {n.title}
                    </p>
                    {isUnread && (
                      <span
                        className={`w-2 h-2 rounded-full ${style.dot} shrink-0 mt-1.5`}
                      />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                    {n.description}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1 font-medium">
                    {n.time}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
