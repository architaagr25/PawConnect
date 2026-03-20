import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:5000";
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));
const socket = io(API_URL);
export default function MyCaseReportModal({
  report,
  onClose,
  onUpdate,
  openChatInitially = false,
}) {
  // ------------------- STATE -------------------
  const [updateText, setUpdateText] = useState("");
  const [treatmentDetails, setTreatmentDetails] = useState("");
  const [finalOutcome, setFinalOutcome] = useState("");
  const [showCompletionOptions, setShowCompletionOptions] = useState(false);
  const [showChat, setShowChat] = useState(openChatInitially);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatId, setChatId] = useState(null);

  const messagesEndRef = useRef(null);
  useEffect(() => {
    if (openChatInitially) {
      setShowChat(true);
    }
  }, [openChatInitially]);
  // ------------------- SCROLL TO BOTTOM -------------------
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  // ------------------- SOCKET LISTENER (ONCE) -------------------
  useEffect(() => {
    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };
    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, []); // <-- attach only once

  // ------------------- FETCH CHAT -------------------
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

          // Join Socket.IO room safely
          socket.emit("joinRoom", data.chatId);
        }
      } catch (err) {
        console.error("Failed to fetch chat:", err);
      }
    };

    fetchChat();
  }, [report._id, showChat]); // <-- only when report._id or chat opens

  // ------------------- HANDLERS -------------------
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
      console.error("Fetch failed:", err);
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
      console.error("Fetch failed:", err);
    }
  };

  const handleMarkCompleted = () => setShowCompletionOptions(true);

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
      console.error("Fetch failed:", err);
    }
  };
  const sendMessage = async () => {
    if (!chatText.trim() || !chatId) return;

    try {
      // Send via socket ONLY, backend will save and emit
      socket.emit("sendMessage", {
        roomId: chatId,
        message: chatText,
        senderId: user.id,
        senderName: user.name,
      });
      // Clear input locally
      setChatText("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };
  // ------------------- RENDER -------------------
  if (!report) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl relative max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white rounded-full p-2 shadow z-50"
        >
          ✕
        </button>

        {/* HEADER */}
        <div className="p-5 border-b sticky top-0 bg-white z-40">
          <h2 className="text-2xl font-semibold text-gray-800">Case Details</h2>
        </div>

        {/* CONTENT */}
        <div className="p-5 space-y-6">
          {/* INFO */}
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

          {/* UPDATES */}
          <div>
            <h3 className="text-lg font-semibold">Updates</h3>
            <div className="bg-gray-50 border rounded-xl p-3 max-h-40 overflow-y-auto text-sm">
              {report.updates?.length > 0 ? (
                report.updates.map((u, idx) => (
                  <p key={u._id || idx} className="py-1 border-b text-gray-700">
                    • {u.message || u}
                  </p>
                ))
              ) : (
                <p className="text-gray-400">No updates yet.</p>
              )}
            </div>
            <textarea
              className="w-full mt-3 border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
              placeholder="Add case update..."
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

          {/* TREATMENT */}
          <div>
            <h3 className="text-lg font-semibold">Treatment Details</h3>
            <textarea
              className="w-full border rounded-xl p-3 text-sm bg-gray-50 focus:ring-2 focus:ring-orange-300 outline-none"
              placeholder="Add treatment notes..."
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

          {/* COMPLETE CASE */}
          {!showCompletionOptions && report.status !== "Rescued" && (
            <button
              onClick={handleMarkCompleted}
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
                <option value="">Select...</option>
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

          {/* CHAT */}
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

                    {/* Messages container */}
                    <div className="flex-1 overflow-y-auto mb-2 px-2">
                      {messages.map((m, i) => {
                        // Ensure sender comparison is a string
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
                                {new Date(m.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="flex gap-2 mt-auto">
                      <input
                        value={chatText}
                        onChange={(e) => setChatText(e.target.value)}
                        className="border p-2 flex-1 rounded"
                        placeholder="Type a message..."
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
  );
}
