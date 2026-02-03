import { useState, useEffect } from "react";
import { getChampionStats } from "../api/champions";

export function DashboardStats() {
  const [stats, setStats] = useState({ 
    total: 0, 
    avgWinRate: 0,
    avgPickRate: 0,
    avgBanRate: 0,
    topClass: "N/A",
    topRole: "N/A"
  });

  useEffect(() => {
    getChampionStats().then(setStats);
  }, []);

  return (
    <div className="stats-dashboard" style={dashboardStyle}>
      <div className="stat-card" style={cardStyle}>
        <h3>Total Champions</h3>
        <span className="stat-number">{stats.total}</span>
      </div>
      <div className="stat-card" style={cardStyle}>
        <h3>Avg Win Rate</h3>
        <span className="stat-number" style={{ color: stats.avgWinRate > 50 ? "#2ecc71" : "#e74c3c" }}>
          {stats.avgWinRate}%
        </span>
      </div>
      
      {/* New Stats from Backend Enhancement */}
      <div className="stat-card" style={cardStyle}>
        <h3>Avg Ban Rate</h3>
        <span className="stat-number" style={{ color: "#e67e22" }}>
          {stats.avgBanRate}%
        </span>
      </div>
      <div className="stat-card" style={cardStyle}>
        <h3>Top Class</h3>
        <span className="stat-number" style={{ fontSize: "1.2rem", color: "#3498db" }}>
          {stats.topClass}
        </span>
      </div>
    </div>
  );
}

const dashboardStyle = {
  display: "flex",
  gap: "20px",
  marginBottom: "30px",
  justifyContent: "center",
  flexWrap: "wrap"
};

const cardStyle = {
  backgroundColor: "#1e1e20",
  padding: "20px",
  borderRadius: "8px",
  minWidth: "150px",
  textAlign: "center",
  border: "1px solid #333",
  boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
  flex: "1"
};
