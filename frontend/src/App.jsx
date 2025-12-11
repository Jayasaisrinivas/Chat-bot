// frontend/src/App.jsx
import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function formatTime(ts) {
  try {
    if (!ts) return "";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch history on page load
  useEffect(() => {
    async function fetchMessages() {
      try {
        const res = await fetch(`${API_BASE}/api/messages`);
        if (!res.ok) throw new Error("Failed to fetch messages");
        const data = await res.json();
        setMessages(data);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    }
    fetchMessages();
  }, []);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to send message");
      }

      const updatedConversation = await res.json();
      setMessages(updatedConversation);
      setInput("");
    } catch (err) {
      console.error("Error sending message:", err);
      // Optionally show a user-facing error toast here
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="app-root">
      <div className="chat-shell">
        <header className="chat-header">
          <div className="chat-title-group">
            <div className="chat-avatar">
              <span>AI</span>
            </div>
            <div>
              <h1 className="chat-title">Chat with AI</h1>
              <p className="chat-subtitle">Your conversation is stored and reloaded on refresh.</p>
            </div>
          </div>
        </header>

        <main className="chat-main">
          <div className="chat-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`msg-row ${m.role === "user" ? "msg-row-user" : "msg-row-assistant"}`}
              >
                <div className="msg-bubble">
                  <div className="msg-meta">
                    <span className="msg-role">{m.role === "user" ? "You" : "AI"}</span>
                    <span className="msg-time">{formatTime(m.created_at)}</span>
                  </div>
                  <div className="msg-text">{m.content}</div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {loading && (
            <div className="chat-status">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
              <span className="chat-status-text">AI is thinking...</span>
            </div>
          )}
        </main>

        <footer className="chat-footer">
          <div className="chat-input-wrapper">
            <textarea
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message and press Enter to send..."
              rows={2}
            />
            <button
              className="chat-send-btn"
              onClick={handleSend}
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </div>
          <p className="chat-hint">
            Messages are saved in the backend (SQLite) and will reappear after refresh.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
