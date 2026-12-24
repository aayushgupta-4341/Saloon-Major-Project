import "./ChatBox.css";
import { useState, useEffect, useRef } from "react";

function ChatBox() {
  const [message, setMessage] = useState("");
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! Welcome to Rent a Chair.",
      sender: "stylist",
    },
  ]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: message.trim(),
        sender: "customer",
      },
    ]);

    setMessage("");
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
  <h2>Chat with Stylist</h2>

  <a href="tel:+919876543210" className="call-button">
    📞 Call Stylist
  </a>
</div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${msg.sender}`}
          >
            {msg.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-box">
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default ChatBox;

