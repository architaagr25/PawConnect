// frontend/src/components/AdoptionChatModal.jsx
import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:5000";
const socket = io(API_URL);

export default function AdoptionChatModal({
  applicationId,
  animalType,
  onClose,
}) {
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [chatText, setChatText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [participants, setParticipants] = useState([]);

  const messagesEndRef = useRef(null);
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // ── fetch / create chat ────────────────────────────────────────
  useEffect(() => {
    if (!applicationId) return;

    const fetchChat = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_URL}/api/chat/adoption/${applicationId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (!res.ok) {
          const err = await res.json();
          setError(err.message || "Failed to load chat");
          return;
        }

        const data = await res.json();
        setChatId(data.chatId);
        setMessages(data.messages || []);
        setParticipants(data.participants || []);

        socket.emit("joinRoom", data.chatId);
      } catch (err) {
        console.error("Adoption chat fetch error:", err);
        setError("Could not connect to chat");
      } finally {
        setLoading(false);
      }
    };

    fetchChat();
  }, [applicationId, token]);

  // ── listen for incoming messages ───────────────────────────────
  useEffect(() => {
    const handler = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("receiveAdoptionMessage", handler);
    return () => socket.off("receiveAdoptionMessage", handler);
  }, []);

  // ── scroll to bottom ───────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── send message ───────────────────────────────────────────────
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

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── helpers ────────────────────────────────────────────────────
  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const otherParticipant = participants.find(
    (p) => (p._id || p).toString() !== user.id,
  );

  // ── render ─────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl flex flex-col"
        style={{ height: "85vh", maxHeight: "640px" }}
      >
        {/* ── Header ── */}
        <div
          className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-[#A14100] to-[#EA6A00]
                        rounded-t-2xl text-white shrink-0"
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg">
            🐾
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold truncate">
              Chat about {animalType || "this animal"}
            </p>
            <p className="text-xs text-orange-100 truncate">
              {otherParticipant
                ? `Talking with ${otherParticipant.name || "volunteer"}`
                : "Connecting with volunteer…"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-2xl font-bold leading-none shrink-0"
          >
            ✕
          </button>
        </div>

        {/* ── Body ── */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            <div className="text-center">
              <div className="text-3xl mb-2 animate-bounce">💬</div>
              <p>Loading chat…</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center text-center p-6">
            <div>
              <p className="text-red-500 font-semibold mb-2">⚠️ {error}</p>
              <p className="text-gray-500 text-sm">
                Make sure a volunteer has been assigned to this rescue first.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-[#FFF9F5]">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
                  <span className="text-4xl mb-2">👋</span>
                  <p className="text-sm font-medium">No messages yet</p>
                  <p className="text-xs mt-1">Say hello to the volunteer!</p>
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
                      className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col`}
                    >
                      {!isMe && (
                        <p className="text-[11px] text-gray-500 font-semibold mb-0.5 px-1">
                          {m.senderName || "Volunteer"}
                        </p>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                          ${
                            isMe
                              ? "bg-gradient-to-br from-[#A14100] to-[#EA6A00] text-white rounded-tr-sm"
                              : "bg-white text-gray-800 rounded-tl-sm shadow-sm border border-orange-100"
                          }`}
                      >
                        {m.text}
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 px-1
                        ${isMe ? "text-orange-400" : "text-gray-400"}`}
                      >
                        {formatTime(m.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-orange-100 bg-white rounded-b-2xl shrink-0">
              <div className="flex gap-2 items-end">
                <textarea
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message… (Enter to send)"
                  rows={1}
                  className="flex-1 border border-orange-200 rounded-xl px-3 py-2.5 text-sm
                             resize-none outline-none focus:ring-2 focus:ring-orange-300
                             bg-[#FFF9F5] placeholder-gray-400"
                  style={{ minHeight: "44px", maxHeight: "120px" }}
                  onInput={(e) => {
                    e.target.style.height = "auto";
                    e.target.style.height =
                      Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!chatText.trim()}
                  className="bg-gradient-to-br from-[#A14100] to-[#EA6A00] text-white
                             px-4 py-2.5 rounded-xl font-semibold text-sm
                             hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed
                             shrink-0"
                >
                  Send
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 text-center">
                Messages are visible to you and the assigned volunteer
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
