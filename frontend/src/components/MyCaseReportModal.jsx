// frontend/src/components/MyCaseReportModal.jsx
import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:5000";
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");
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
  const [confirming, setConfirming] = useState(false);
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

  // Volunteer confirms handover
  const handleVolunteerConfirm = async () => {
    if (
      !window.confirm("Confirm that you have handed the animal to the adopter?")
    )
      return;
    setConfirming(true);
    try {
      const res = await fetch(
        `${API_URL}/api/adoption/${application._id}/volunteer-confirm`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.ok) {
        alert("✅ Handover confirmed! The adopter will now confirm receipt.");
        onClose();
      } else {
        const d = await res.json();
        alert(d.message || "Failed to confirm");
      }
    } catch {
      alert("Something went wrong");
    } finally {
      setConfirming(false);
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const canConfirm =
    application.status === "Approved" && !application.volunteerConfirmed;
  const alreadyConfirmed =
    application.volunteerConfirmed &&
    application.status === "Awaiting Completion";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl flex flex-col"
        style={{ height: "85vh", maxHeight: "640px" }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-orange-700 to-orange-500 rounded-t-2xl text-white shrink-0">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm shrink-0">
            {(application.fullName || "A").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm truncate">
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

        {/* Volunteer confirm banner */}
        {canConfirm && (
          <div className="px-4 py-3 bg-green-50 border-b border-green-200 shrink-0">
            <p className="text-xs font-semibold text-green-800 mb-2">
              🤝 Ready to hand over to this adopter?
            </p>
            <button
              onClick={handleVolunteerConfirm}
              disabled={confirming}
              className="w-full py-2 bg-green-600 text-white rounded-xl text-sm font-semibold
                         hover:bg-green-700 transition disabled:opacity-60"
            >
              {confirming ? "Confirming…" : "✅ Confirm Handover to Adopter"}
            </button>
          </div>
        )}

        {alreadyConfirmed && (
          <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 shrink-0 text-center">
            <p className="text-xs font-semibold text-blue-700">
              ✅ Handover confirmed — waiting for adopter to confirm receipt
            </p>
          </div>
        )}

        {application.status === "Completed" && (
          <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-200 shrink-0 text-center">
            <p className="text-xs font-semibold text-emerald-700">
              🎉 Adoption fully completed!
            </p>
          </div>
        )}

        {/* Body */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            Loading chat…
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center text-red-400 text-sm p-4 text-center">
            ⚠️ {error}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-[#FFF9F5]">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
                  <span className="text-3xl mb-2">💬</span>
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
                        <p className="text-[11px] text-gray-500 font-semibold mb-0.5 px-1">
                          {m.senderName || "Adopter"}
                        </p>
                      )}
                      <div
                        className={`px-3 py-2 rounded-2xl text-sm leading-relaxed
                        ${isMe ? "bg-orange-600 text-white rounded-tr-sm" : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-orange-100"}`}
                      >
                        {m.text}
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 px-1 ${isMe ? "text-orange-400" : "text-gray-400"}`}
                      >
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  placeholder="Type a message…"
                  className="flex-1 border border-orange-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-[#FFF9F5]"
                />
                <button
                  onClick={sendMessage}
                  disabled={!chatText.trim()}
                  className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-700 transition disabled:opacity-40"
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

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (openChatInitially) setShowChat(true);
  }, [openChatInitially]);

  const scrollToBottom = () =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [messages]);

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

  // Fetch adoption applications for "Put for Adoption" cases
  useEffect(() => {
    if (report?.finalOutcome !== "Put for Adoption") return;
    const fetchApplications = async () => {
      setLoadingApps(true);
      try {
        const res = await fetch(
          `http://localhost:5000/api/adoption/for-report/${report._id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) setAdoptionApplications(await res.json());
      } catch (err) {
        console.error("Fetch adoption apps error:", err);
      } finally {
        setLoadingApps(false);
      }
    };
    fetchApplications();
  }, [report._id, report?.finalOutcome]);

  const handleAddUpdate = async () => {
    if (!updateText.trim()) return;
    try {
      const res = await fetch(
        `${API_URL}/api/reports/${report._id}/addUpdate`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ updateText }),
        },
      );
      const data = await res.json();
      if (!res.ok)
        return alert(
          data.message || "Only the Lead Volunteer can perform this action",
        );
      onUpdate(data);
      setUpdateText("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTreatment = async () => {
    if (!treatmentDetails.trim()) return;
    try {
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
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinalOutcomeSubmit = async () => {
    if (!finalOutcome) return;
    try {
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
    } catch (err) {
      console.error(err);
    }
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

  if (!report) return null;

  const statusBadgeColor = {
    Pending: "bg-amber-100 text-amber-700",
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-600",
    "Awaiting Completion": "bg-blue-100 text-blue-700",
    Completed: "bg-emerald-100 text-emerald-700",
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl relative max-h-[90vh] overflow-y-auto flex flex-col">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white rounded-full p-2 shadow z-50"
          >
            ✕
          </button>

          <div className="p-5 border-b sticky top-0 bg-white z-40">
            <h2 className="text-2xl font-semibold text-gray-800">
              Case Details
            </h2>
          </div>

          <div className="p-5 space-y-6">
            {/* Basic info */}
            <div className="bg-gray-50 border rounded-xl p-4 space-y-2 text-sm">
              <p>
                <strong>Animal Type:</strong> {report.animalType}
              </p>
              <p>
                <strong>Location:</strong> {report.location?.address}
              </p>
              <p>
                <strong>Description:</strong> {report.description}
              </p>
              <p>
                <strong>Status:</strong> {report.status}
              </p>
              <p>
                <strong>Lead Volunteer:</strong>{" "}
                {report.leadVolunteer?.name || "Not Assigned"}
              </p>
            </div>

            {/* Updates */}
            <div>
              <h3 className="text-lg font-semibold">Updates</h3>
              <div className="bg-gray-50 border rounded-xl p-3 max-h-40 overflow-y-auto text-sm">
                {report.updates?.length > 0 ? (
                  report.updates.map((u, idx) => (
                    <p
                      key={u._id || idx}
                      className="py-1 border-b text-gray-700"
                    >
                      • {u.message || u}
                    </p>
                  ))
                ) : (
                  <p className="text-gray-400">No updates yet.</p>
                )}
              </div>
              <textarea
                className="w-full mt-3 border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
                placeholder="Add case update…"
                value={updateText}
                onChange={(e) => setUpdateText(e.target.value)}
              />
              <button
                onClick={handleAddUpdate}
                className="mt-2 w-full py-3 bg-orange-700 text-white rounded-xl hover:bg-orange-800 transition"
              >
                Add Update
              </button>
            </div>

            {/* Treatment */}
            <div>
              <h3 className="text-lg font-semibold">Treatment Details</h3>
              <textarea
                className="w-full border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
                placeholder="Add treatment notes…"
                value={treatmentDetails}
                onChange={(e) => setTreatmentDetails(e.target.value)}
              />
              <button
                onClick={handleAddTreatment}
                className="mt-2 w-full py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition"
              >
                Save Treatment
              </button>
            </div>

            {/* Complete Case */}
            {!showCompletionOptions && report.status !== "Rescued" && (
              <button
                onClick={() => setShowCompletionOptions(true)}
                className="w-full py-3 bg-orange-800 text-white rounded-xl hover:bg-orange-950 transition"
              >
                Mark Case as Completed
              </button>
            )}
            {showCompletionOptions && (
              <div>
                <label className="text-gray-700 font-semibold text-lg">
                  Final Outcome:
                </label>
                <select
                  className="w-full border p-3 rounded-xl mt-2 bg-gray-50"
                  value={finalOutcome}
                  onChange={(e) => setFinalOutcome(e.target.value)}
                >
                  <option value="">Select…</option>
                  <option value="Rescued">Rescued</option>
                  <option value="Sent to NGO">Sent to NGO</option>
                  <option value="Put for Adoption">Put for Adoption</option>
                </select>
                <button
                  onClick={handleFinalOutcomeSubmit}
                  className="mt-3 w-full py-3 bg-orange-700 text-white rounded-xl hover:bg-orange-800 transition"
                >
                  Submit Outcome
                </button>
              </div>
            )}

            {/* Adoption Applicants Chat (with volunteer-confirm per applicant) */}
            {report.finalOutcome === "Put for Adoption" && (
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  💬 Chat with Applicants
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
                        className={`flex items-center justify-between rounded-xl px-4 py-3 border
                        ${
                          app.status === "Completed"
                            ? "bg-emerald-50 border-emerald-200"
                            : app.status === "Awaiting Completion"
                              ? "bg-blue-50 border-blue-200"
                              : "bg-orange-50 border-orange-200"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm text-gray-800">
                            {app.fullName}
                          </p>
                          <p className="text-xs text-gray-500">{app.phone}</p>
                          <span
                            className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full
                            ${statusBadgeColor[app.status] || "bg-gray-100 text-gray-600"}`}
                          >
                            {app.status}
                          </span>
                        </div>
                        <button
                          onClick={() => setSelectedApplication(app)}
                          className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-700 transition"
                        >
                          💬 Chat
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Rescue team chat */}
            {report.status === "Assigned" && (
              <>
                {!showChat && (
                  <button
                    onClick={() => setShowChat(true)}
                    className="mt-3 w-full py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
                  >
                    Open Volunteer Chat
                  </button>
                )}
                {showChat && (
                  <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white w-full max-w-md p-4 rounded-xl flex flex-col h-[80vh]">
                      <h3 className="font-semibold text-lg mb-2">Case Chat</h3>
                      <div className="flex-1 overflow-y-auto mb-2 px-2">
                        {messages.map((m, i) => {
                          const senderId =
                            typeof m.sender === "object"
                              ? m.sender._id
                              : m.sender;
                          const isYou = senderId === user.id;
                          return (
                            <div
                              key={i}
                              className={`flex mb-2 ${isYou ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`px-3 py-2 rounded-xl max-w-[70%] ${isYou ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-800"}`}
                              >
                                {!isYou && (
                                  <p className="font-semibold text-sm mb-1">
                                    {m.senderName}
                                  </p>
                                )}
                                <p className="text-sm">{m.text}</p>
                                <p className="text-xs text-gray-500 mt-1 text-right">
                                  {new Date(m.timestamp).toLocaleTimeString(
                                    [],
                                    { hour: "2-digit", minute: "2-digit" },
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                      <div className="flex gap-2 mt-auto">
                        <input
                          value={chatText}
                          onChange={(e) => setChatText(e.target.value)}
                          className="border p-2 flex-1 rounded"
                          placeholder="Type a message…"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") sendMessage();
                          }}
                        />
                        <button
                          onClick={sendMessage}
                          className="bg-orange-600 text-white px-4 rounded"
                        >
                          Send
                        </button>
                      </div>
                      <button
                        onClick={() => setShowChat(false)}
                        className="mt-2 text-sm text-gray-500"
                      >
                        Close Chat
                      </button>
                    </div>
                  </div>
                )}
              </>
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
