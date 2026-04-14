import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import API_BASE_URL from "../config/api";

const API_URL = API_BASE_URL;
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

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const otherParticipant = participants.find(
    (p) => (p._id || p).toString() !== user.id,
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ height: "85vh", maxHeight: "640px" }}
      >
        <div
          className="flex items-center gap-3 px-5 py-4 shrink-0"
          style={{ background: "linear-gradient(135deg, #A14100, #EA6A00)" }}
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
            {(animalType || "?").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="font-bold text-white truncate"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {animalType || "Adoption Chat"}
            </p>
            <p className="text-xs text-orange-100 truncate">
              {otherParticipant
                ? `With ${otherParticipant.name || "volunteer"}`
                : "Connecting…"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white text-xl font-bold leading-none shrink-0"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div
            className="flex-1 flex items-center justify-center"
            style={{ background: "#FFF9F2" }}
          >
            <p className="text-[#8B6340] text-sm">Loading chat…</p>
          </div>
        ) : error ? (
          <div
            className="flex-1 flex items-center justify-center p-6 text-center"
            style={{ background: "#FFF9F2" }}
          >
            <div>
              <p className="text-red-500 font-semibold text-sm mb-2">
                ⚠ {error}
              </p>
              <p className="text-[#8B6340] text-xs">
                Make sure a volunteer has been assigned to this rescue first.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div
              className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
              style={{ background: "#FFF9F2" }}
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center text-[#8B6340]">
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
                      className={`max-w-[75%] flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      {!isMe && (
                        <p className="text-[11px] text-[#8B6340] font-semibold mb-0.5 px-1">
                          {m.senderName || "Volunteer"}
                        </p>
                      )}
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? "text-white rounded-tr-sm" : "bg-white text-[#1A0A00] rounded-tl-sm shadow-sm border border-[#FFE4C4]"}`}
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
              <div className="flex gap-2 items-end">
                <textarea
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message… (Enter to send)"
                  rows={1}
                  className="flex-1 border border-[#FFE4C4] rounded-xl px-3 py-2.5 text-sm resize-none outline-none focus:border-[#A14100] bg-[#FFF9F2] text-[#1A0A00] placeholder:text-[#C4956A]"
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
                  className="text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90 disabled:opacity-40 shrink-0"
                  style={{
                    background: "linear-gradient(135deg, #A14100, #EA6A00)",
                  }}
                >
                  Send
                </button>
              </div>
              <p className="text-[10px] text-[#8B6340] mt-1.5 text-center">
                Messages visible to you and the assigned volunteer
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
