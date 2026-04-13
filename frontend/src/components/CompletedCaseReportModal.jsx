import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:5000";
const socket = io(API_URL);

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
          {
            headers: { Authorization: `Bearer ${token}` },
          },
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ height: "80vh", maxHeight: "580px" }}
      >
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
            <p className="text-[11px] text-orange-100">Adoption inquiry</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-xl font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-[#8B6340] text-sm">
            Loading chat…
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center text-red-500 text-sm p-4 text-center">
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

export default function CompletedCaseReportModal({
  report,
  onClose,
  openAdoptionChatInitially = false,
}) {
  const token = localStorage.getItem("token");
  const [adoptionApplications, setAdoptionApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (
      openAdoptionChatInitially &&
      adoptionApplications.length > 0 &&
      !selectedApplication
    ) {
      setSelectedApplication(adoptionApplications[0]);
    }
  }, [openAdoptionChatInitially, adoptionApplications, selectedApplication]);

  useEffect(() => {
    if (report?.finalOutcome !== "Put for Adoption") return;
    setLoadingApps(true);
    fetch(`${API_URL}/api/adoption/for-report/${report._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setAdoptionApplications)
      .catch(console.error)
      .finally(() => setLoadingApps(false));
  }, [report?._id, report?.finalOutcome]);

  const handleApprove = async (appId) => {
    if (!window.confirm("Approve this adoption application?")) return;
    setActionLoading(appId);
    const res = await fetch(`${API_URL}/api/adoption/${appId}/approve`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || "Failed to approve");
      setActionLoading(null);
      return;
    }
    setAdoptionApplications((prev) =>
      prev.map((a) => (a._id === appId ? { ...a, status: "Approved" } : a)),
    );
    setActionLoading(null);
  };

  const handleReject = async (appId) => {
    if (!window.confirm("Reject this adoption application?")) return;
    setActionLoading(appId);
    const res = await fetch(`${API_URL}/api/adoption/${appId}/reject`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || "Failed to reject");
      setActionLoading(null);
      return;
    }
    setAdoptionApplications((prev) =>
      prev.map((a) => (a._id === appId ? { ...a, status: "Rejected" } : a)),
    );
    setActionLoading(null);
  };

  if (!report) return null;

  const leadName =
    report.leadVolunteer?.fullName ||
    report.leadVolunteer?.name ||
    "Not Assigned";
  const supportNames = report.supportVolunteers?.length
    ? report.supportVolunteers.map((v) => v.fullName || v.name).join(", ")
    : "None";

  const appStatusBadge = {
    Pending: "bg-[#FEF3C7] text-[#92400E]",
    Approved: "bg-[#D1FAE5] text-[#065F46]",
    Rejected: "bg-red-100 text-red-600",
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-[100] p-4 overflow-y-auto py-8">
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
          <div className="relative">
            <img
              src={report.imageUrl}
              alt="animal"
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-gray-600 hover:bg-white transition-colors text-sm font-bold"
            >
              ✕
            </button>
            <div className="absolute bottom-4 left-5">
              <p
                className="text-white text-2xl font-bold capitalize"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {report.animalType}
              </p>
              <div className="flex gap-2 mt-1">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46]">
                  Rescued
                </span>
                {report.finalOutcome && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white">
                    {report.finalOutcome}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <InfoBlock
                label="Location"
                value={report.location?.address || "Unknown"}
              />
              <InfoBlock label="Lead Volunteer" value={leadName} />
              <InfoBlock label="Support" value={supportNames} />
              <InfoBlock
                label="Completed"
                value={
                  report.updates?.length
                    ? new Date(
                        report.updates[report.updates.length - 1].createdAt,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "—"
                }
              />
            </div>

            {report.description && (
              <div>
                <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-2">
                  Description
                </p>
                <p className="text-sm text-[#4A2C0A] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-4 py-3 leading-relaxed">
                  {report.description}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-3">
                Rescue Timeline
              </p>
              <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-4 max-h-44 overflow-y-auto">
                {report.updates?.length > 0 ? (
                  <div className="space-y-3">
                    {report.updates.map((u) => (
                      <div
                        key={u._id}
                        className="bg-white rounded-xl px-3 py-2.5 border border-[#FFE4C4]"
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-bold text-[#A14100]">
                            {u.status}
                          </span>
                          <span className="text-[10px] text-[#8B6340]">
                            {new Date(u.createdAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-[#4A2C0A]">{u.message}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#8B6340]">
                    No updates available.
                  </p>
                )}
              </div>
            </div>

            {report.treatmentDetails && (
              <div>
                <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-2">
                  Treatment Summary
                </p>
                <p className="text-sm text-[#4A2C0A] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-4 py-3 leading-relaxed">
                  {report.treatmentDetails}
                </p>
              </div>
            )}

            {report.finalOutcome === "Put for Adoption" && (
              <div>
                <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-3">
                  Adoption Applicants
                </p>
                {loadingApps ? (
                  <p className="text-sm text-[#8B6340]">Loading applicants…</p>
                ) : adoptionApplications.length === 0 ? (
                  <p className="text-sm text-[#8B6340] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-4">
                    No adoption applications yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {adoptionApplications.map((app) => (
                      <div
                        key={app._id}
                        className={`rounded-xl px-4 py-3 border ${app.status === "Approved" ? "bg-[#D1FAE5] border-[#6EE7B7]" : app.status === "Rejected" ? "bg-red-50 border-red-200" : "bg-[#FFF7ED] border-[#FFE4C4]"}`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div>
                            <p className="font-semibold text-sm text-[#1A0A00]">
                              {app.fullName}
                            </p>
                            <p className="text-xs text-[#8B6340]">
                              {app.phone}
                            </p>
                            <span
                              className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${appStatusBadge[app.status] || "bg-gray-100 text-gray-600"}`}
                            >
                              {app.status}
                            </span>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <button
                              onClick={() => setSelectedApplication(app)}
                              className="text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                              style={{
                                background:
                                  "linear-gradient(135deg, #A14100, #EA6A00)",
                              }}
                            >
                              Chat
                            </button>
                            {app.status !== "Approved" &&
                              app.status !== "Rejected" && (
                                <button
                                  onClick={() => handleApprove(app._id)}
                                  disabled={actionLoading === app._id}
                                  className="bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7] px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-green-200 transition-colors disabled:opacity-50"
                                >
                                  {actionLoading === app._id ? "…" : "Approve"}
                                </button>
                              )}
                            {app.status !== "Rejected" && (
                              <button
                                onClick={() => handleReject(app._id)}
                                disabled={actionLoading === app._id}
                                className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
                              >
                                {actionLoading === app._id ? "…" : "Reject"}
                              </button>
                            )}
                            {app.status === "Approved" && (
                              <span className="bg-[#D1FAE5] text-[#065F46] border border-[#6EE7B7] px-3 py-1.5 rounded-xl text-xs font-semibold">
                                Approved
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

function InfoBlock({ label, value }) {
  return (
    <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl px-3 py-2.5">
      <p className="text-[10px] font-semibold text-[#8B6340] uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <p className="text-sm text-[#1A0A00] font-medium leading-snug">{value}</p>
    </div>
  );
}
