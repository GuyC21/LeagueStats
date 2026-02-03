import { useState, useEffect, useRef } from "react";
import { chatWithChampion } from "../api/champions";

const ChatSection = ({ championName }) => {
  const [messages, setMessages] = useState([
    { sender: "system", text: `You are connected with ${championName}.` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // Widget toggle state
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, loading, isOpen]);

  // Reset chat when champion changes
  useEffect(() => {
    setMessages([
        { sender: "system", text: `You are connected with ${championName}.` }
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
      setMessages((prev) => [...prev, { sender: "system", text: "Connection lost. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  // 1. Minimized State (Floating Button)
  if (!isOpen) {
    return (
        <button 
          onClick={() => setIsOpen(true)}
          style={styles.floatingButton}
          title={`Chat with ${championName}`}
        >
           <div style={styles.avatarFab}>
             {championName.charAt(0)}
           </div>
           <span style={styles.fabText}>Chat</span>
        </button>
    );
  }

  // 2. Expanded State (Popup Window)
  return (
    <div style={styles.widgetContainer}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
            <div style={styles.avatarPlaceholder}>
              {championName.charAt(0)}
            </div>
            <div>
               <h3 style={styles.headerTitle}>{championName}</h3>
               <div style={styles.statusIndicator}>
                 <span style={styles.onlineDot}></span> Online
               </div>
            </div>
        </div>
        <button onClick={() => setIsOpen(false)} style={styles.closeButton}>
           ✕
        </button>
      </div>
      
      {/* Messages Area */}
      <div style={styles.chatWindow}>
        {messages.map((msg, idx) => {
           const isUser = msg.sender === "user";
           const isSystem = msg.sender === "system";
           
           if (isSystem) {
             return (
               <div key={idx} style={styles.systemMessage}>
                 {msg.text}
               </div>
             );
           }
           
           return (
             <div key={idx} style={{ 
               display: "flex", 
               justifyContent: isUser ? "flex-end" : "flex-start",
               marginBottom: "12px"
             }}>
               {!isUser && (
                 <div style={{...styles.avatarSmall, marginRight: "8px"}}>
                    {championName.charAt(0)}
                 </div>
               )}
               <div style={isUser ? styles.userBubble : styles.botBubble}>
                 {msg.text}
               </div>
             </div>
           );
        })}
        
        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "12px" }}>
             <div style={{...styles.avatarSmall, marginRight: "8px"}}>
                {championName.charAt(0)}
             </div>
             <div style={styles.botBubble}>
                <span className="typing-dot">●</span>
                <span className="typing-dot">●</span>
                <span className="typing-dot">●</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} style={styles.inputArea}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={styles.input}
          disabled={loading}
          autoFocus
        />
        <button 
          type="submit" 
          disabled={loading || !input.trim()}
          style={styles.sendButton}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    </div>
  );
};

// Modern Dark Theme Styles
const styles = {
  // Widget Positioning
  widgetContainer: {
    position: "fixed",
    bottom: "20px",
    left: "20px",
    width: "min(380px, calc(100vw - 40px))", // Responsive: max 380px or screen width minus padding
    height: "min(600px, 80vh)",
    backgroundColor: "#1e1e20",
    borderRadius: "16px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
    border: "1px solid #333",
    overflow: "hidden",
    fontFamily: "'Inter', sans-serif",
    zIndex: 1000,
    display: "flex",
    flexDirection: "column"
  },
  floatingButton: {
    position: "fixed",
    bottom: "30px",
    left: "30px", // Slightly detached from exact corner
    backgroundColor: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "50px", // Pill shape
    padding: "12px 24px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 4px 15px rgba(52, 152, 219, 0.4)",
    cursor: "pointer",
    zIndex: 1000,
    transition: "transform 0.2s, box-shadow 0.2s",
    fontWeight: "600",
    fontSize: "1rem"
  },
  
  // Header
  header: {
    backgroundColor: "#2a2a2d",
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #333",
    flexShrink: 0
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  headerTitle: {
    margin: 0,
    color: "#fff",
    fontSize: "1rem",
    fontWeight: "600"
  },
  statusIndicator: {
    display: "flex",
    alignItems: "center",
    fontSize: "0.75rem",
    color: "#aaa",
    gap: "6px"
  },
  onlineDot: {
    width: "6px",
    height: "6px",
    backgroundColor: "#2ecc71",
    borderRadius: "50%"
  },
  closeButton: {
    background: "none",
    border: "none",
    color: "#aaa",
    fontSize: "1.2rem",
    cursor: "pointer",
    padding: "4px"
  },
  
  // Components
  fabText: {
     letterSpacing: "0.5px"
  },
  avatarPlaceholder: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#c0392b",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "1rem",
  },
  avatarFab: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "rgba(255,255,255,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.8rem",
    fontWeight: "bold"
  },
  
  // Chat Area
  chatWindow: {
    flex: 1, // Takes remaining space
    padding: "20px",
    overflowY: "auto",
    backgroundColor: "#18181b",
    display: "flex",
    flexDirection: "column"
  },
  systemMessage: {
    textAlign: "center",
    fontSize: "0.8rem",
    color: "#666",
    margin: "10px 0",
    fontStyle: "italic"
  },
  avatarSmall: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "#c0392b",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.7rem",
    fontWeight: "bold",
    marginTop: "auto"
  },
  botBubble: {
    backgroundColor: "#2a2a2d",
    color: "#ecf0f1",
    padding: "10px 14px",
    borderRadius: "16px 16px 16px 4px",
    maxWidth: "75%",
    lineHeight: "1.4",
    fontSize: "0.9rem",
    boxShadow: "0 1px 2px rgba(0,0,0,0.2)"
  },
  userBubble: {
    backgroundColor: "#3498db",
    color: "white",
    padding: "10px 14px",
    borderRadius: "16px 16px 4px 16px",
    maxWidth: "75%",
    lineHeight: "1.4",
    fontSize: "0.9rem",
    boxShadow: "0 1px 2px rgba(0,0,0,0.2)"
  },
  
  // Input
  inputArea: {
    backgroundColor: "#2a2a2d",
    padding: "12px 16px",
    display: "flex",
    gap: "10px",
    borderTop: "1px solid #333",
    alignItems: "center",
    flexShrink: 0
  },
  input: {
    flex: 1,
    backgroundColor: "#18181b",
    border: "1px solid #444",
    borderRadius: "20px",
    padding: "10px 16px",
    color: "white",
    fontSize: "0.9rem",
    outline: "none",
  },
  sendButton: {
    backgroundColor: "transparent",
    border: "none",
    color: "#3498db",
    cursor: "pointer",
    padding: "6px",
  }
};

export default ChatSection;
