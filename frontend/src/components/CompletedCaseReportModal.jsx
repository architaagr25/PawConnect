// frontend/src/components/CompletedCaseReportModal.jsx
import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:5000";
const socket = io(API_URL);

// ─────────────────────────────────────────────────────────────────
//  Adoption Chat Panel
// ─────────────────────────────────────────────────────────────────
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
        const res = await fetch(`${API_URL}/api/chat/adoption/${application._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) { setError("Could not load chat"); return; }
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl flex flex-col"
        style={{ height: "80vh", maxHeight: "580px" }}
      >
        <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-orange-700 to-orange-500 rounded-t-2xl text-white shrink-0">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm shrink-0">
            {(application.fullName || "A").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm truncate">{application.fullName || "Adopter"}</p>
            <p className="text-[11px] text-orange-100">Adoption inquiry chat</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-xl font-bold shrink-0">✕</button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Loading chat…</div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center text-red-400 text-sm p-4 text-center">⚠️ {error}</div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-[#FFF9F5]">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
                  <span className="text-3xl mb-2">💬</span>
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs mt-1">Start the conversation!</p>
                </div>
              )}
              {messages.map((m, i) => {
                const senderId = typeof m.sender === "object" ? m.sender._id : m.sender;
                const isMe = senderId === user.id;
                return (
                  <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                      {!isMe && (
                        <p className="text-[11px] text-gray-500 font-semibold mb-0.5 px-1">
                          {m.senderName || "Adopter"}
                        </p>
                      )}
                      <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed
                        ${isMe ? "bg-orange-600 text-white rounded-tr-sm" : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-orange-100"}`}>
                        {m.text}
                      </div>
                      <p className={`text-[10px] mt-0.5 px-1 ${isMe ? "text-orange-400" : "text-gray-400"}`}>
                        {formatTime(m.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="px-4 py-3 border-t border-orange-100 bg-white rounded-b-2xl shrink-0">
              <div className="flex gap-2">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                  placeholder="Type a message…"
                  className="flex-1 border border-orange-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-[#FFF9F5]"
                />
                <button
                  onClick={sendMessage}
                  disabled={!chatText.trim()}
                  className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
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

// ─────────────────────────────────────────────────────────────────
//  Main Modal
// ─────────────────────────────────────────────────────────────────
export default function CompletedCaseReportModal({
  report,
  onClose,
  openAdoptionChatInitially = false,
}) {
  const [adoptionApplications, setAdoptionApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (
      openAdoptionChatInitially &&
      adoptionApplications.length > 0 &&
      !selectedApplication
    ) {
      setSelectedApplication(adoptionApplications[0]);
    }
  }, [openAdoptionChatInitially, adoptionApplications, selectedApplication]);

  const fetchApplications = async () => {
    if (report?.finalOutcome !== "Put for Adoption") return;
    setLoadingApps(true);
    try {
      const res = await fetch(
        `${API_URL}/api/adoption/for-report/${report._id}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.ok) setAdoptionApplications(await res.json());
    } catch (err) {
      console.error("Fetch adoption apps error:", err);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [report?._id, report?.finalOutcome]);

  const handleApprove = async (appId) => {
    if (!window.confirm("Approve this adoption application?")) return;
    setActionLoading(appId);
    try {
      const res = await fetch(`${API_URL}/api/adoption/${appId}/approve`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Failed to approve");
      setAdoptionApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: "Approved" } : a))
      );
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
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
      if (!res.ok) return alert(data.message || "Failed to reject");
      setAdoptionApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: "Rejected" } : a))
      );
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setActionLoading(null);
    }
  };

  if (!report) return null;

  const leadName = report.leadVolunteer?.fullName || report.leadVolunteer?.name || "Not Assigned";
  const supportNames = report.supportVolunteers?.length
    ? report.supportVolunteers.map((v) => v.fullName || v.name).join(", ")
    : "None";

  const statusBadgeColor = {
    Pending:  "bg-yellow-100 text-yellow-700",
    Approved: "bg-green-100  text-green-700",
    Rejected: "bg-red-100    text-red-600",
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
        <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto border border-orange-200">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-[200] bg-white border border-orange-300 p-2 rounded-full shadow-md hover:bg-orange-50 active:scale-95 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Header */}
          <div className="p-5 border-b bg-[#FFF6F6] sticky top-0 z-50">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#a54403]">Completed Rescue Report</h2>
            <p className="text-sm text-gray-600">Final documented rescue summary</p>
          </div>

          {/* Body */}
          <div className="p-5 space-y-6">
            <img src={report.imageUrl} alt="animal case" className="w-full h-40 sm:h-64 object-cover rounded-2xl shadow-md border" />

            <div className="flex flex-wrap gap-3 mt-3">
              <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">{report.animalType}</span>
              {report.finalOutcome && (
                <span className="px-4 py-2 bg-black text-white rounded-full text-sm font-medium">{report.finalOutcome}</span>
              )}
            </div>

            <div className="bg-[#FFF6F6] border border-orange-200 rounded-2xl p-5 space-y-3 text-sm leading-relaxed">
              <p><strong className="text-[#a54403]">Location:</strong> {report.location?.address}</p>
              <p><strong className="text-[#a54403]">Description:</strong> {report.description}</p>
              <p><strong className="text-[#a54403]">Lead Volunteer:</strong> {leadName}</p>
              <p><strong className="text-[#a54403]">Support Volunteers:</strong> {supportNames}</p>
              <p><strong className="text-[#a54403]">Created At:</strong> {new Date(report.createdAt).toLocaleString()}</p>
              <p><strong className="text-[#a54403]">Completed At:</strong> {new Date(report.updates[report.updates.length - 1].createdAt).toLocaleString()}</p>
            </div>

            {/* Rescue Timeline */}
            <div>
              <h3 className="text-lg font-bold text-[#a54403] mb-2">Rescue Timeline</h3>
              <div className="bg-[#FFF6F6] border border-orange-200 rounded-2xl p-4 max-h-48 overflow-y-auto space-y-2 text-sm">
                {report.updates?.length > 0 ? (
                  report.updates.map((u) => (
                    <div key={u._id} className="p-2 bg-white rounded-xl shadow-sm border border-orange-100">
                      <span className="font-semibold text-orange-700">{u.status}: </span>{u.message}
                      <div className="text-[11px] text-gray-500 mt-1">{new Date(u.createdAt).toLocaleString()}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400">No updates available.</p>
                )}
              </div>
            </div>

            {/* Treatment */}
            <div>
              <h3 className="text-lg font-bold text-[#a54403] mb-2">Treatment Summary</h3>
              <p className="bg-[#FFF6F6] border border-orange-200 rounded-2xl p-4 text-sm leading-relaxed">
                {report.treatmentDetails || "No treatment details available."}
              </p>
            </div>

            {/* Final Outcome */}
            <div>
              <h3 className="text-lg font-bold text-[#a54403] mb-2">Final Outcome</h3>
              <p className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-sm font-medium text-gray-700">
                {report.finalOutcome}
              </p>
            </div>

            {/* ── Adoption Applicants Section ── */}
            {report.finalOutcome === "Put for Adoption" && (
              <div>
                <h3 className="text-lg font-bold text-[#a54403] mb-2 flex items-center gap-2">
                  🐾 Adoption Applicants
                </h3>

                {loadingApps ? (
                  <p className="text-gray-400 text-sm">Loading applicants…</p>
                ) : adoptionApplications.length === 0 ? (
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-sm text-gray-500">
                    No adoption applications yet for this animal.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {adoptionApplications.map((app) => (
                      <div
                        key={app._id}
                        className={`rounded-xl px-4 py-3 border
                          ${app.status === "Approved"
                            ? "bg-green-50 border-green-200"
                            : app.status === "Rejected"
                            ? "bg-red-50 border-red-200"
                            : "bg-orange-50 border-orange-200"}`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div>
                            <p className="font-semibold text-sm text-gray-800">{app.fullName}</p>
                            <p className="text-xs text-gray-500">{app.phone}</p>
                            <span className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full
                              ${statusBadgeColor[app.status] || "bg-gray-100 text-gray-600"}`}>
                              {app.status}
                            </span>
                          </div>

                          <div className="flex gap-2 flex-wrap">
                            {/* Chat */}
                            <button
                              onClick={() => setSelectedApplication(app)}
                              className="bg-orange-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-orange-700 transition"
                            >
                              💬 Chat
                            </button>

                            {/* Approve */}
                            {app.status !== "Approved" && app.status !== "Rejected" && (
                              <button
                                onClick={() => handleApprove(app._id)}
                                disabled={actionLoading === app._id}
                                className="bg-green-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-green-700 transition disabled:opacity-50"
                              >
                                {actionLoading === app._id ? "…" : "✓ Approve"}
                              </button>
                            )}

                            {/* Reject */}
                            {app.status !== "Rejected" && (
                              <button
                                onClick={() => handleReject(app._id)}
                                disabled={actionLoading === app._id}
                                className="bg-red-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-red-600 transition disabled:opacity-50"
                              >
                                {actionLoading === app._id ? "…" : "✕ Reject"}
                              </button>
                            )}

                            {/* Approved badge */}
                            {app.status === "Approved" && (
                              <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-xl text-xs font-semibold border border-green-300">
                                ✓ Approved
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedApplication && (
        <AdoptionChatPanel
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </>
  );
}