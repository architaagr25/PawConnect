import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import API_BASE_URL from "../config/api";

const API_URL = API_BASE_URL;
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");
const socket = io(API_URL);

function AdoptionChatPanel({ application, onClose }) {
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [chatText, setChatText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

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
        style={{ height: "85vh", maxHeight: "640px" }}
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
            <p className="text-[11px] text-orange-100">
              Status:{" "}
              <span className="font-semibold">{application.status}</span>
            </p>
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
                  <p className="text-sm font-medium">No messages yet</p>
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

export default function MyCaseReportModal({
  report,
  onClose,
  onUpdate,
  openChatInitially = false,
}) {
  const [updateText, setUpdateText] = useState("");
  const [treatmentDetails, setTreatmentDetails] = useState("");
  const [finalOutcome, setFinalOutcome] = useState("");
  const [showCompletionOptions, setShowCompletionOptions] = useState(false);
  const [showChat, setShowChat] = useState(openChatInitially);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatId, setChatId] = useState(null);
  const [adoptionApplications, setAdoptionApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const messagesEndRef = useRef(null);
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  useEffect(() => {
    if (openChatInitially) setShowChat(true);
  }, [openChatInitially]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handler = (message) => setMessages((prev) => [...prev, message]);
    socket.on("receiveMessage", handler);
    return () => socket.off("receiveMessage", handler);
  }, []);

  useEffect(() => {
    if (!report || !showChat) return;
    const fetchChat = async () => {
      try {
        const res = await fetch(`${API_URL}/api/chat/case/${report._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data?.chatId) {
          setChatId(data.chatId);
          setMessages(data.messages || []);
          socket.emit("joinRoom", data.chatId);
        }
      } catch (err) {
        console.error("Failed to fetch chat:", err);
      }
    };
    fetchChat();
  }, [report._id, showChat]);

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
  }, [report._id, report?.finalOutcome]);

  const handleAddUpdate = async () => {
    if (!updateText.trim()) return;
    const res = await fetch(`${API_URL}/api/reports/${report._id}/addUpdate`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ updateText }),
    });
    const data = await res.json();
    if (!res.ok)
      return alert(
        data.message || "Only the Lead Volunteer can perform this action",
      );
    onUpdate(data);
    setUpdateText("");
  };

  const handleAddTreatment = async () => {
    if (!treatmentDetails.trim()) return;
    const res = await fetch(
      `${API_URL}/api/reports/${report._id}/add-treatment`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ treatmentDetails }),
      },
    );
    const data = await res.json();
    if (!res.ok)
      return alert(
        data.message || "Only the Lead Volunteer can perform this action",
      );
    onUpdate(data);
    setTreatmentDetails("");
  };

  const handleFinalOutcomeSubmit = async () => {
    if (!finalOutcome) return;
    const res = await fetch(`${API_URL}/api/reports/${report._id}/complete`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ finalOutcome }),
    });
    const data = await res.json();
    if (!res.ok)
      return alert(
        data.message || "Only the Lead Volunteer can perform this action",
      );
    onUpdate(data);
    setShowCompletionOptions(false);
    onClose();
  };

  const sendMessage = () => {
    if (!chatText.trim() || !chatId) return;
    socket.emit("sendMessage", {
      roomId: chatId,
      message: chatText,
      senderId: user.id,
      senderName: user.name,
    });
    setChatText("");
  };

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

  const statusBadge = {
    Pending: "bg-[#FEF3C7] text-[#92400E]",
    Approved: "bg-[#D1FAE5] text-[#065F46]",
    Rejected: "bg-red-100 text-red-600",
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative max-h-[90vh] overflow-hidden flex flex-col">
          <div
            className="px-6 py-5 border-b border-[#FFE4C4] shrink-0"
            style={{ background: "#FFF9F2" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#A14100] uppercase tracking-wider mb-1">
                  Active Case
                </p>
                <h2
                  className="text-xl font-bold text-[#1A0A00]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {report.animalType}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white border border-[#FFE4C4] flex items-center justify-center text-[#8B6340] hover:bg-[#FFE4C4] transition-colors text-sm font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <InfoBlock
                label="Location"
                value={report.location?.address || "Unknown"}
              />
              <InfoBlock label="Status" value={report.status} />
              <InfoBlock
                label="Lead Volunteer"
                value={report.leadVolunteer?.name || "Not Assigned"}
              />
              <InfoBlock
                label="Description"
                value={report.description || "—"}
              />
            </div>

            <Section title="Case Updates">
              <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-3 max-h-36 overflow-y-auto text-sm mb-3 space-y-1.5">
                {report.updates?.length > 0 ? (
                  report.updates.map((u, idx) => (
                    <p
                      key={u._id || idx}
                      className="text-[#4A2C0A] border-b border-[#FFE4C4] pb-1.5 last:border-0 last:pb-0"
                    >
                      <span className="font-semibold text-[#A14100]">
                        {u.status}:
                      </span>{" "}
                      {u.message}
                    </p>
                  ))
                ) : (
                  <p className="text-[#8B6340]">No updates yet.</p>
                )}
              </div>
              <textarea
                className="w-full border border-[#FFE4C4] rounded-xl p-3 text-sm bg-[#FFF9F2] focus:border-[#A14100] outline-none resize-none text-[#1A0A00] placeholder:text-[#C4956A]"
                placeholder="Add a case update…"
                rows={3}
                value={updateText}
                onChange={(e) => setUpdateText(e.target.value)}
              />
              <ActionButton onClick={handleAddUpdate} label="Add Update" />
            </Section>

            <Section title="Treatment Details">
              <textarea
                className="w-full border border-[#FFE4C4] rounded-xl p-3 text-sm bg-[#FFF9F2] focus:border-[#A14100] outline-none resize-none text-[#1A0A00] placeholder:text-[#C4956A]"
                placeholder="Add treatment notes…"
                rows={3}
                value={treatmentDetails}
                onChange={(e) => setTreatmentDetails(e.target.value)}
              />
              <ActionButton
                onClick={handleAddTreatment}
                label="Save Treatment"
                secondary
              />
            </Section>

            {!showCompletionOptions && report.status !== "Rescued" && (
              <button
                onClick={() => setShowCompletionOptions(true)}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #A14100, #EA6A00)",
                }}
              >
                Mark Case as Completed
              </button>
            )}

            {showCompletionOptions && (
              <div className="bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-[#1A0A00]">
                  Select Final Outcome
                </p>
                <select
                  className="w-full border border-[#FFE4C4] p-3 rounded-xl bg-white text-sm text-[#1A0A00] outline-none focus:border-[#A14100]"
                  value={finalOutcome}
                  onChange={(e) => setFinalOutcome(e.target.value)}
                >
                  <option value="">Choose outcome…</option>
                  <option value="Rescued">Rescued</option>
                  <option value="Sent to NGO">Sent to NGO</option>
                  <option value="Put for Adoption">Put for Adoption</option>
                </select>
                <div className="flex gap-3">
                  <button
                    onClick={handleFinalOutcomeSubmit}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{
                      background: "linear-gradient(135deg, #A14100, #EA6A00)",
                    }}
                  >
                    Submit Outcome
                  </button>
                  <button
                    onClick={() => setShowCompletionOptions(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-[#8B6340] bg-white border border-[#FFE4C4] hover:bg-[#FFF7ED] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {report.finalOutcome === "Put for Adoption" && (
              <Section title="Adoption Applicants">
                {loadingApps ? (
                  <p className="text-[#8B6340] text-sm">Loading applicants…</p>
                ) : adoptionApplications.length === 0 ? (
                  <p className="text-sm text-[#8B6340] bg-[#FFF7ED] border border-[#FFE4C4] rounded-xl p-4">
                    No applications yet.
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
                              className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${statusBadge[app.status] || "bg-gray-100 text-gray-600"}`}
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
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Section>
            )}

            {report.status === "Assigned" && !showChat && (
              <button
                onClick={() => setShowChat(true)}
                className="w-full py-3 rounded-xl text-sm font-semibold text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4] transition-colors"
              >
                Open Team Chat
              </button>
            )}
          </div>
        </div>
      </div>

      {showChat && report.status === "Assigned" && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[100] p-4">
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            style={{ height: "80vh" }}
          >
            <div
              className="flex items-center gap-3 px-5 py-4 shrink-0"
              style={{
                background: "linear-gradient(135deg, #A14100, #EA6A00)",
              }}
            >
              <p
                className="font-bold text-white flex-1"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Team Chat
              </p>
              <button
                onClick={() => setShowChat(false)}
                className="text-white/80 hover:text-white font-bold text-xl"
              >
                ✕
              </button>
            </div>
            <div
              className="flex-1 overflow-y-auto px-4 py-3 space-y-2"
              style={{ background: "#FFF9F2" }}
            >
              {messages.map((m, i) => {
                const senderId =
                  typeof m.sender === "object" ? m.sender._id : m.sender;
                const isYou = senderId === user.id;
                return (
                  <div
                    key={i}
                    className={`flex ${isYou ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${isYou ? "text-white rounded-tr-sm" : "bg-white text-[#1A0A00] rounded-tl-sm border border-[#FFE4C4]"}`}
                      style={
                        isYou
                          ? {
                              background:
                                "linear-gradient(135deg, #A14100, #EA6A00)",
                            }
                          : {}
                      }
                    >
                      {!isYou && (
                        <p className="font-semibold text-xs text-[#A14100] mb-1">
                          {m.senderName}
                        </p>
                      )}
                      {m.text}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="flex gap-2 px-4 py-3 border-t border-[#FFE4C4] bg-white shrink-0">
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="border border-[#FFE4C4] p-2.5 flex-1 rounded-xl text-sm outline-none focus:border-[#A14100] bg-[#FFF9F2] text-[#1A0A00] placeholder:text-[#C4956A]"
                placeholder="Type a message…"
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
              />
              <button
                onClick={sendMessage}
                className="text-white px-4 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #A14100, #EA6A00)",
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedApplication && (
        <AdoptionChatPanel
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[#8B6340] uppercase tracking-wider mb-3">
        {title}
      </p>
      {children}
    </div>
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

function ActionButton({ onClick, label, secondary }) {
  return (
    <button
      onClick={onClick}
      className={`w-full mt-2 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 ${secondary ? "text-[#A14100] bg-[#FFF7ED] border border-[#FFE4C4] hover:bg-[#FFE4C4]" : "text-white"}`}
      style={
        secondary
          ? {}
          : { background: "linear-gradient(135deg, #A14100, #EA6A00)" }
      }
    >
      {label}
    </button>
  );
}
