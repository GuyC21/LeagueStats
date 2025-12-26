import { useState } from "react";
import { RoleFilter, ChampionTable, DashboardStats } from "../components";
import { resetDatabase } from "../api/champions";

function HomePage() {
  const [role, setRole] = useState("ALL");
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    if (window.confirm("Are you sure you want to reset the database? This will delete all changes.")) {
      setResetting(true);
      try {
        await resetDatabase();
        window.location.reload();
      } catch (err) {
        alert("Failed to reset database");
      } finally {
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