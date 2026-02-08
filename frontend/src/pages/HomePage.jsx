import { useState } from "react";
import { RoleFilter, ChampionTable, DashboardStats, useToast } from "../components";
import { resetDatabase } from "../api/champions";

function HomePage() {
  const [role, setRole] = useState("ALL");
  const [resetting, setResetting] = useState(false);
  const { showToast } = useToast();

  const handleReset = async () => {
    if (window.confirm("Are you sure you want to reset the database? This will delete all changes.")) {
      setResetting(true);
      try {
        await resetDatabase();
        showToast("Database reset successfully!", "success");
        // Reload after a short delay so user sees the toast
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        showToast("Failed to reset database", "error");
        setResetting(false);
      }
    }
  };

  return (
    <div className="container">
      <DashboardStats />
      <RoleFilter current={role} onSelect={setRole} />
      <ChampionTable key={role} role={role} />
      <div style={{ marginTop: "40px", textAlign: "center", borderTop: "1px solid #333", paddingTop: "20px" }}>
        <button 
          onClick={handleReset} 
          disabled={resetting}
          style={{
            background: "#c0392b", color: "#fff", border: "none", padding: "10px 20px", 
            borderRadius: "5px", cursor: "pointer", fontWeight: "bold"
          }}
        >
          {resetting ? "Resetting..." : "⚠️ Reset Database to Default"}
        </button>
      </div>
    </div>
  );
}

export { HomePage };