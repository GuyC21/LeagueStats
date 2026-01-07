import { useState, useEffect } from "react";
import { chatWithChampion } from "../api/champions";

const ChatSection = ({ championName }) => {
  const [messages, setMessages] = useState([
    { sender: "system", text: `You are now chatting with ${championName}...` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Reset chat when champion changes
  useEffect(() => {
    setMessages([
        { sender: "system", text: `You are now chatting with ${championName}...` }
    ]);
  }, [championName]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await chatWithChampion(championName, userMessage.text);
      const botMessage = { sender: "bot", text: response.response };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [...prev, { sender: "system", text: "Error: Could not reach champion." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-section" style={{ 
      marginTop: "30px", 
      border: "1px solid #ddd", 
      borderRadius: "8px", 
      padding: "20px",
      backgroundColor: "#f9f9f9"
    }}>
      <h3>💬 Chat with {championName}</h3>
      
      <div className="chat-window" style={{ 
        height: "300px", 
        overflowY: "auto", 
        border: "1px solid #eee", 
        marginBottom: "15px", 
        padding: "10px",
        backgroundColor: "white",
        borderRadius: "4px"
      }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ 
            textAlign: msg.sender === "user" ? "right" : "left", 
            marginBottom: "10px" 
          }}>
            <span style={{ 
              display: "inline-block", 
              padding: "8px 12px", 
              borderRadius: "15px", 
              backgroundColor: msg.sender === "user" ? "#3498db" : (msg.sender === "system" ? "#95a5a6" : "#e67e22"),
              color: "white",
              fontSize: "0.95rem"
            }}>
              {msg.text}
            </span>
          </div>
        ))}
        {loading && <div style={{ color: "#7f8c8d", fontStyle: "italic" }}>{championName} is typing...</div>}
      </div>

      <form onSubmit={handleSend} style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${championName} something...`}
          style={{ flex: 1, padding: "10px", borderRadius: "4px", border: "1px solid #ccc" }}
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            padding: "10px 20px", 
            backgroundColor: "#2ecc71", 
            color: "white", 
            border: "none", 
            borderRadius: "4px", 
            cursor: loading ? "not-allowed" : "pointer" 
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatSection;
