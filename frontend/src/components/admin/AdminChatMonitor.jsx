// frontend/src/components/admin/AdminChatMonitor.jsx
import React, { useState, useEffect, useCallback } from "react";
import API_BASE_URL from "../../config/api";

const API_BASE = API_BASE_URL;

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
      <div className="flex gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-3 bg-gray-100 rounded w-3/4" />
        </div>
      </div>
      <div className="space-y-1.5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-3 bg-gray-100 rounded w-full" />
        ))}
      </div>
    </div>
  );
}

function ChatCard({ chat, onClick }) {
  const lastMsg = chat.messages?.[chat.messages.length - 1];
  const msgCount = chat.messages?.length || 0;

  return (
    <div
      onClick={() => onClick(chat)}
      className={`bg-white rounded-2xl border p-4 cursor-pointer transition-all duration-200
                  hover:shadow-md hover:-translate-y-0.5
                  ${
                    chat.status === "closed"
                      ? "border-gray-100 opacity-70"
                      : "border-pink-100 shadow-sm"
                  }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          {chat.report?.imageUrl ? (
            <img
              src={chat.report.imageUrl}
              alt={chat.report.animalType}
              className="w-10 h-10 rounded-xl object-cover border border-gray-100 shrink-0"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB0B0] to-[#FFD09B]
                            flex items-center justify-center text-white text-lg shrink-0"
            >
              🐾
            </div>
          )}
          <div>
            <p className="font-bold text-gray-700 text-sm capitalize leading-tight">
              {chat.report?.animalType || "Unknown Animal"}
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
              📍 {chat.report?.location?.address || "Unknown location"}
            </p>
          </div>
        </div>

        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0
          ${
            chat.status === "closed"
              ? "bg-gray-100 text-gray-500"
              : "bg-green-100 text-green-600"
          }`}
        >
          {chat.status === "closed" ? "Closed" : "Active"}
        </span>
      </div>

      {/* Participants */}
      <div className="text-[11px] text-gray-500 mb-2">
        👥{" "}
        {chat.participants?.map((p) => p.name).join(", ") || "No participants"}
      </div>

      {/* Last message */}
      {lastMsg ? (
        <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-600">
          <span className="font-semibold">{lastMsg.senderName || "User"}:</span>{" "}
          <span className="line-clamp-1">{lastMsg.text}</span>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs text-gray-400 italic">
          No messages yet
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-2.5">
        <span className="text-[11px] text-gray-400">{msgCount} messages</span>
        <span className="text-[11px] text-pink-400 font-semibold">View →</span>
      </div>
    </div>
  );
}

function ChatDetailModal({ chat, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {chat.report?.imageUrl && (
              <img
                src={chat.report.imageUrl}
                alt=""
                className="w-10 h-10 rounded-xl object-cover border"
              />
            )}
            <div>
              <p className="font-bold text-gray-800 capitalize">
                {chat.report?.animalType || "Case"} Chat
              </p>
              <p className="text-xs text-gray-400">
                {chat.participants?.map((p) => p.name).join(" · ") ||
                  "No participants"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-xl font-bold leading-none"
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {!chat.messages || chat.messages.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">
              No messages in this chat
            </p>
          ) : (
            chat.messages.map((msg, i) => (
              <div key={i} className="flex flex-col">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-xs font-bold text-gray-700">
                    {msg.senderName || "User"}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {msg.timestamp
                      ? new Date(msg.timestamp).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
                <div
                  className="bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700
                                border border-gray-100 max-w-[90%]"
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <p className="text-xs text-gray-400 text-center">
            Admin view — read-only monitoring
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminChatMonitor() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all"); // all | active | closed
  const [selected, setSelected] = useState(null);
  const token = localStorage.getItem("token");

  const fetchChats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all reports that have a lead volunteer (they all get a chat room)
      const res = await fetch(`${API_BASE_URL}/api/reports/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reports = await res.json();

      // For each report that has been Assigned or Rescued, fetch its chat
      const assignedReports = reports.filter(
        (r) =>
          r.leadVolunteer &&
          (r.status === "Assigned" || r.status === "Rescued"),
      );

      const chatResults = await Promise.allSettled(
        assignedReports.map(async (report) => {
          const chatRes = await fetch(
            `${API_BASE}/api/chat/case/${report._id}`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          if (!chatRes.ok) return null;
          const chatData = await chatRes.json();
          return {
            ...chatData,
            report: {
              _id: report._id,
              animalType: report.animalType,
              imageUrl: report.imageUrl,
              location: report.location,
              status: report.status,
            },
            participants: chatData.messages
              ? [
                  ...new Map(
                    chatData.messages
                      .filter((m) => m.senderName)
                      .map((m) => [m.senderName, { name: m.senderName }]),
                  ).values(),
                ]
              : [],
            status: report.status === "Rescued" ? "closed" : "active",
          };
        }),
      );

      const validChats = chatResults
        .filter((r) => r.status === "fulfilled" && r.value)
        .map((r) => r.value);

      setChats(validChats);
    } catch (e) {
      console.error("AdminChatMonitor:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const filtered = chats.filter((c) => {
    if (filter === "active") return c.status === "active";
    if (filter === "closed") return c.status === "closed";
    return true;
  });

  const activeCount = chats.filter((c) => c.status === "active").length;
  const closedCount = chats.filter((c) => c.status === "closed").length;

  return (
    <>
      <div className="space-y-5">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: "Total Chats",
              value: chats.length,
              color: "text-gray-700",
              bg: "bg-white",
            },
            {
              label: "Active",
              value: activeCount,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "Closed",
              value: closedCount,
              color: "text-gray-500",
              bg: "bg-gray-50",
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`${s.bg} rounded-2xl shadow-sm border border-gray-100 p-4 text-center`}
            >
              <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5 font-semibold uppercase tracking-wide">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Filter bar */}
        <div
          className="bg-white rounded-2xl shadow-sm border border-gray-100 px-5 py-4
                        flex items-center justify-between gap-3 flex-wrap"
        >
          <div>
            <h3 className="font-bold text-gray-800">Chat Monitor</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Read-only view of all volunteer case chats
            </p>
          </div>
          <div className="flex gap-2">
            {["all", "active", "closed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition
                  ${
                    filter === f
                      ? "bg-pink-500 text-white"
                      : "bg-gray-100 text-gray-500 hover:bg-pink-50 hover:text-pink-500"
                  }`}
              >
                {f}
              </button>
            ))}
            <button
              onClick={fetchChats}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100
                         text-gray-500 hover:bg-gray-200 transition"
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            ⚠️ {error} —{" "}
            <button onClick={fetchChats} className="underline font-semibold">
              Retry
            </button>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <p className="text-4xl mb-3">💬</p>
            <p className="text-gray-500 font-semibold">No chats found</p>
            <p className="text-gray-400 text-sm mt-1">
              Chats are created when a volunteer takes lead on a rescue
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((chat, i) => (
              <ChatCard key={i} chat={chat} onClick={setSelected} />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <ChatDetailModal chat={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
