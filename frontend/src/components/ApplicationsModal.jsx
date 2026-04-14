import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import API_BASE_URL from "../config/api";

const API_URL = API_BASE_URL;
const socket = io(API_URL);

// ── Adoption Chat Panel ──────────────────────────────────────────
function AdoptionChatPanel({ application, onClose }) {
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [chatText, setChatText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchChat = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/chat/adoption/${application._id}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok) {
          setError("Could not load chat");
          return;
        }
        const data = await res.json();
        setChatId(data.chatId);
        setMessages(data.messages || []);
        socket.emit("joinRoom", data.chatId);
      } catch {
        setError("Connection error");
      } finally {
        setLoading(false);
      }
    };
    fetchChat();
  }, [application._id]);

  useEffect(() => {
    const handler = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("receiveAdoptionMessage", handler);
    return () => socket.off("receiveAdoptionMessage", handler);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!chatText.trim() || !chatId) return;
    socket.emit("sendAdoptionMessage", {
      roomId: chatId,
      message: chatText,
      senderId: user.id,
      senderName: user.name,
    });
    setChatText("");
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[300] p-4">
      <div
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ height: "80vh", maxHeight: "580px" }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-5 py-4 shrink-0"
          style={{ background: "linear-gradient(135deg, #A14100, #EA6A00)" }}
        >
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm text-white shrink-0">
            {(application.fullName || "A").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-white truncate">
              {application.fullName || "Adopter"}
            </p>
            <p className="text-[11px] text-orange-100">Adoption chat</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-xl font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div
            className="flex-1 flex items-center justify-center text-[#8B6340] text-sm"
            style={{ background: "#FFF9F2" }}
          >
            Loading chat…
          </div>
        ) : error ? (
          <div
            className="flex-1 flex items-center justify-center text-red-500 text-sm p-4 text-center"
            style={{ background: "#FFF9F2" }}
          >
            ⚠ {error}
          </div>
        ) : (
          <>
            <div
              className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
              style={{ background: "#FFF9F2" }}
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-[#8B6340] text-center">
                  <p className="text-sm">No messages yet</p>
                </div>
              )}
              {messages.map((m, i) => {
                const senderId =
                  typeof m.sender === "object" ? m.sender._id : m.sender;
                const isMe = senderId === user.id;
                return (
                  <div
                    key={i}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      {!isMe && (
                        <p className="text-[11px] text-[#8B6340] font-semibold mb-0.5 px-1">
                          {m.senderName || "Adopter"}
                        </p>
                      )}
                      <div
                        className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${isMe ? "text-white rounded-tr-sm" : "bg-white text-[#1A0A00] rounded-tl-sm shadow-sm border border-[#FFE4C4]"}`}
                        style={
                          isMe
                            ? {
                                background:
                                  "linear-gradient(135deg, #A14100, #EA6A00)",
                              }
                            : {}
                        }
                      >
                        {m.text}
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 px-1 ${isMe ? "text-[#A14100]" : "text-[#8B6340]"}`}
                      >
                        {formatTime(m.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="px-4 py-3 border-t border-[#FFE4C4] bg-white shrink-0">
              <div className="flex gap-2">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  placeholder="Type a message…"
                  className="flex-1 border border-[#FFE4C4] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#A14100] bg-[#FFF9F2] text-[#1A0A00] placeholder:text-[#C4956A]"
                />
                <button
                  onClick={sendMessage}
                  disabled={!chatText.trim()}
                  className="text-white px-4 py-2 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-40"
                  style={{
                    background: "linear-gradient(135deg, #A14100, #EA6A00)",
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── View Application Detail Panel ────────────────────────────────
function ViewApplicationPanel({ application, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[300] p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ background: "linear-gradient(135deg, #A14100, #EA6A00)" }}
        >
          <div>
            <p
              className="font-bold text-white"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              Adoption Application
            </p>
            <p className="text-xs text-orange-100 mt-0.5">
              Submitted by {application.fullName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-4">
          {/* Adopter info */}
          <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-2xl p-4 flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shrink-0"
              style={{
                background: "linear-gradient(135deg, #A14100, #EA6A00)",
              }}
            >
              {(application.fullName || "A").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-[#1A0A00]">{application.fullName}</p>
              <p className="text-xs text-[#8B6340] mt-0.5">
                {application.phone}
              </p>
              <p className="text-xs text-[#8B6340]">{application.address}</p>
            </div>
          </div>

          {/* Application fields */}
          {[
            { label: "Reason for Adopting", value: application.reason },
            { label: "Experience with Animals", value: application.experience },
            { label: "Space Description", value: application.spaceDescription },
          ]
            .filter((f) => f.value)
            .map((f) => (
              <div key={f.label}>
                <p className="text-[10px] font-bold text-[#8B6340] uppercase tracking-wider mb-1.5">
                  {f.label}
                </p>
                <p className="text-sm text-[#4A2C0A] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-4 py-3 leading-relaxed">
                  {f.value}
                </p>
              </div>
            ))}

          {/* Submitted date + status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-3 py-2.5">
              <p className="text-[10px] font-semibold text-[#8B6340] uppercase tracking-wider mb-0.5">
                Submitted
              </p>
              <p className="text-sm text-[#1A0A00] font-medium">
                {new Date(application.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-3 py-2.5">
              <p className="text-[10px] font-semibold text-[#8B6340] uppercase tracking-wider mb-0.5">
                Status
              </p>
              <span
                className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-0.5
                ${
                  application.status === "Approved"
                    ? "bg-[#D1FAE5] text-[#065F46]"
                    : application.status === "Rejected"
                      ? "bg-red-100 text-red-600"
                      : "bg-[#FEF3C7] text-[#92400E]"
                }`}
              >
                {application.status}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Applications Modal ──────────────────────────────────────
export default function ApplicationsModal({ report, onClose }) {
  const token = localStorage.getItem("token");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [chatApp, setChatApp] = useState(null); // open chat panel
  const [viewApp, setViewApp] = useState(null); // open view application panel

  useEffect(() => {
    if (!report?._id) return;
    setLoading(true);
    fetch(`${API_URL}/api/adoption/for-report/${report._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setApplications)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [report?._id]);

  const handleApprove = async (appId) => {
    if (!window.confirm("Approve this adoption application?")) return;
    setActionLoading(appId);
    try {
      const res = await fetch(`${API_URL}/api/adoption/${appId}/approve`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to approve");
        return;
      }
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: "Approved" } : a)),
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (appId) => {
    if (!window.confirm("Reject this adoption application?")) return;
    setActionLoading(appId);
    try {
      const res = await fetch(`${API_URL}/api/adoption/${appId}/reject`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to reject");
        return;
      }
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: "Rejected" } : a)),
      );
    } finally {
      setActionLoading(null);
    }
  };

  const appStatusBadge = {
    Pending: "bg-[#FEF3C7] text-[#92400E]",
    Approved: "bg-[#D1FAE5] text-[#065F46]",
    Rejected: "bg-red-100 text-red-600",
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-[200] p-4 overflow-y-auto py-8">
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div
            className="px-6 py-5 flex items-center justify-between"
            style={{ background: "linear-gradient(135deg, #A14100, #EA6A00)" }}
          >
            <div className="flex items-center gap-3">
              <img
                src={report.imageUrl}
                alt=""
                className="w-12 h-12 rounded-2xl object-cover border-2 border-white/30"
              />
              <div>
                <p
                  className="font-bold text-white text-lg capitalize"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {report.animalType} — Applications
                </p>
                <p className="text-xs text-orange-100 mt-0.5">
                  {loading
                    ? "Loading…"
                    : `${applications.length} applicant${applications.length !== 1 ? "s" : ""}`}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors text-sm font-bold"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {loading ? (
              <div className="py-16 text-center">
                <div className="animate-pulse text-[#8B6340] text-sm">
                  Loading applications…
                </div>
              </div>
            ) : applications.length === 0 ? (
              <div className="py-16 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="font-semibold text-[#4A2C0A]">
                  No applications yet
                </p>
                <p className="text-sm text-[#8B6340] mt-1">
                  {report.finalOutcome === "Put for Adoption"
                    ? "Adopters haven't applied yet. They can find this animal in the adoption portal."
                    : "This case wasn't marked as 'Put for Adoption', so no applications are expected."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => (
                  <div
                    key={app._id}
                    className={`rounded-2xl border overflow-hidden transition-all
                      ${
                        app.status === "Approved"
                          ? "border-[#6EE7B7] bg-[#F0FDF4]"
                          : app.status === "Rejected"
                            ? "border-red-200 bg-red-50/40"
                            : "border-[#FFE4C4] bg-[#FFF9F2]"
                      }`}
                  >
                    {/* Applicant header row */}
                    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/60">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                          style={{
                            background:
                              "linear-gradient(135deg, #A14100, #EA6A00)",
                          }}
                        >
                          {(app.fullName || "A").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-[#1A0A00] text-sm">
                            {app.fullName}
                          </p>
                          <p className="text-xs text-[#8B6340]">{app.phone}</p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${appStatusBadge[app.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {app.status}
                        {app.status === "Approved" &&
                          app.adopterConfirmed &&
                          " · Confirmed 🎉"}
                      </span>
                    </div>

                    {/* Quick preview */}
                    <div className="px-4 py-3">
                      <p className="text-xs text-[#8B6340] line-clamp-2 mb-3">
                        <span className="font-semibold text-[#A14100]">
                          Reason:{" "}
                        </span>
                        {app.reason || "—"}
                      </p>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-2">
                        {/* View Application */}
                        <button
                          onClick={() => setViewApp(app)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-[#4A2C0A] border border-[#FFD09B] hover:bg-[#FFF7ED] transition-colors"
                        >
                          📄 View Application
                        </button>

                        {/* Chat */}
                        <button
                          onClick={() => setChatApp(app)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
                          style={{
                            background:
                              "linear-gradient(135deg, #A14100, #EA6A00)",
                          }}
                        >
                          💬 Chat
                        </button>

                        {/* Approve — only when not already approved or rejected */}
                        {app.status !== "Approved" &&
                          app.status !== "Rejected" && (
                            <button
                              onClick={() => handleApprove(app._id)}
                              disabled={actionLoading === app._id}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7] hover:bg-green-200 transition-colors disabled:opacity-50"
                            >
                              {actionLoading === app._id ? "…" : "✓ Approve"}
                            </button>
                          )}

                        {/* Reject — only when not already rejected */}
                        {app.status !== "Rejected" && (
                          <button
                            onClick={() => handleReject(app._id)}
                            disabled={actionLoading === app._id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors disabled:opacity-50"
                          >
                            {actionLoading === app._id ? "…" : "✕ Reject"}
                          </button>
                        )}

                        {/* Already approved badge */}
                        {app.status === "Approved" && (
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7]">
                            ✓ Approved
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full mt-5 py-3 rounded-xl text-sm font-semibold text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Sub-panels */}
      {chatApp && (
        <AdoptionChatPanel
          application={chatApp}
          onClose={() => setChatApp(null)}
        />
      )}
      {viewApp && (
        <ViewApplicationPanel
          application={viewApp}
          onClose={() => setViewApp(null)}
        />
      )}
    </>
  );
}
