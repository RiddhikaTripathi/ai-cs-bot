import React, { useState, useEffect, useRef } from "react";
import { FiSend } from "react-icons/fi";
import { FaRobot, FaUser } from "react-icons/fa";
import "animate.css"; // for smooth animations

function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [botTyping, setBotTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages, botTyping]);

  // Create session
  useEffect(() => {
    fetch("http://localhost:5000/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: "frontend_user" }),
    })
      .then((res) => res.json())
      .then((data) => setSessionId(data.session_id))
      .catch((err) => console.error("Session creation failed:", err));
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    const userText = input;
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userText, timestamp: new Date() },
    ]);
    setInput("");
    setBotTyping(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/sessions/${sessionId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: userText }),
        }
      );
      const data = await response.json();

      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: data.text, timestamp: new Date() },
        ]);
        setBotTyping(false);
      }, 800);
    } catch (err) {
      console.error("Error:", err);
      setBotTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="w-full max-w-md shadow-xl rounded-2xl flex flex-col overflow-hidden bg-white">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 text-center font-bold text-lg">
          AI Customer Support
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 h-96">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              } animate__animated animate__fadeIn`}
            >
              {msg.sender === "bot" && (
                <FaRobot className="text-gray-500 mr-2 w-6 h-6" />
              )}
              {msg.sender === "user" && (
                <FaUser className="text-blue-500 mr-2 w-6 h-6" />
              )}

              <div
                className={`px-4 py-2 rounded-lg max-w-xs break-words shadow-md ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white rounded-br-none"
                    : "bg-gray-200 text-gray-900 rounded-bl-none"
                }`}
              >
                {msg.text}
                <div className="text-xs text-gray-500 mt-1 text-right">
                  {msg.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          ))}

          {botTyping && (
            <div className="flex items-center justify-start animate__animated animate__fadeIn">
              <FaRobot className="text-gray-500 mr-2 w-6 h-6 animate-bounce" />
              <div className="px-4 py-2 rounded-lg max-w-xs bg-gray-200 text-gray-700">
                Typing...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex border-t p-2 bg-gray-50">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={sendMessage}
            className="ml-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full flex items-center justify-center transition duration-200"
          >
            <FiSend className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatBot;
