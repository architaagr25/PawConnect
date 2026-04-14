import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import API_BASE_URL from "../config/api";

const socket = io(API_BASE_URL);

export default function VolunteerChatModal({ report, onClose, user, token }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    // Join chat room
    socket.emit("joinRoom", report._id);

    // Fetch existing messages
    fetch(`${API_BASE_URL}/api/chat/case/${report._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(data.messages || []))
      .catch(console.error);

    // Listen for new messages
    socket.on("receiveMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [report._id, token]);

  const sendMessage = async () => {
    if (!chatText.trim() || !chatId) return;

    const messagePayload = { sender: user.id, text: chatText };

    try {
      // send to backend
      await fetch(`${API_BASE_URL}/api/chat/case/${report._id}/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: chatText }),
      });

      // send via socket
      socket.emit("sendMessage", {
        roomId: chatId,
        message: chatText,
        senderId: user.id,
      });

      // update local state
      setMessages((prev) => [
        ...prev,
        { ...messagePayload, timestamp: new Date() },
      ]);
      setChatText("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-md p-4 rounded-lg">
        <h2 className="font-bold text-xl mb-2">Case Chat</h2>
        <div className="h-64 overflow-y-auto border p-2 mb-2">
          {messages.map((m, i) => (
            <p key={i}>
              <b>{m.sender === user.id ? "You" : m.sender}</b>: {m.text}
            </p>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="border p-2 flex-1 rounded"
            placeholder="Type a message..."
          />
          <button
            onClick={sendMessage}
            className="bg-orange-600 text-white px-4 rounded"
          >
            Send
          </button>
        </div>
        <button onClick={onClose} className="mt-2 text-sm text-gray-500">
          Close
        </button>
      </div>
    </div>
  );
}
