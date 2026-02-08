import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getChampionById, deleteChampion } from "../api/champions";
import { getChampionSkins, getRiotName } from "../api/riot";
import { EditChampionModal, ChatSection, useToast } from "../components";

function ChampionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [champ, setChamp] = useState(null);
  const [skins, setSkins] = useState([]);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleDelete = async () => {
    if (!champ) return;
    if (window.confirm(`Are you sure you want to delete ${champ.name}?`)) {
      try {
        await deleteChampion(champ.id);
        showToast(`${champ.name} deleted successfully`, "success");
        navigate("/");
      } catch (err) {
        showToast("Failed to delete champion", "error");
      }
    }
  };

  useEffect(() => {
    setChamp(null); // Force reset to show loading state and unmount children
    const loadData = async () => {
      // 1. Fetch our DB stats
      const championData = await getChampionById(id);
      setChamp(championData);

      // 2. Fetch Skins from Riot DataDragon
      const skinData = await getChampionSkins(championData.name);
      setSkins(skinData);
    };
    loadData();
  }, [id]);

  // Dynamic Background: Set body background to current champion splash
  useEffect(() => {
    if (champ) {
      const riotName = getRiotName(champ.name);
      document.body.style.backgroundImage = `
        linear-gradient(to bottom, rgba(12, 12, 14, 0.6), rgba(12, 12, 14, 0.95)),
        url('https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${riotName}_0.jpg')
      `;
    }
    
    // Cleanup: Revert to default Aurelion Sol background (from App.css)
    return () => {
      document.body.style.backgroundImage = "";
    };
  }, [champ]);

  const isLoggedIn = !!localStorage.getItem("token");

  if (!champ) return <div className="container" style={{paddingTop: "100px", textAlign: "center"}}>Loading Champion Data...</div>;

  return (
    <div style={{ paddingTop: "40px" }}>
      <div className="container">
        {/* Champion Header (Moved inside container) */}
        <div style={{ display: "flex", alignItems: "center", gap: "25px", marginBottom: "30px" }}>
          <img 
            src={champ.image_url} 
            className="hero-avatar" 
            alt="avatar" 
            style={{ width: "100px", height: "100px", border: "3px solid #111" }} 
          />
          <div className="champ-title">
            <h1>{champ.name}</h1>
            <span>
              {champ.role} • {champ.champion_class}
            </span>
          </div>
        </div>

        <div className="detail-grid" style={{ gridTemplateColumns: isLoggedIn ? "2fr 1fr" : "1fr" }}>
        {/* Left Col: Stats */}
        <div className="card">
          <h2>📊 Season Stats</h2>
          <div className="stat-row">
            <span className="stat-label">Win Rate</span>
            <span className={`stat-val ${champ.win_rate >= 50 ? "text-green" : "text-red"}`}>
              {champ.win_rate}%
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Pick Rate</span>
            <span className="stat-val">{champ.pick_rate}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Ban Rate</span>
            <span className="stat-val">{champ.ban_rate}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Tier</span>
            <span className="stat-val tier-badge">{champ.tier}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">KDA</span>
            <span className="stat-val">{champ.kda}</span>
          </div>
        </div>

        {/* Right Col: Admin Actions */}
        {isLoggedIn && (
          <div className="card">
            <h3>⚙️ Management</h3>
            <p style={{ color: "#888", fontSize: "0.9rem" }}>
              Database ID: {champ.id} <br />
              Score: {champ.score} <br />
              Trend: {champ.trend}
            </p>
            <button
              onClick={() => setIsEditOpen(true)}
              style={{
                width: "100%",
                padding: "10px",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Edit Champion
            </button>
            <button
              onClick={handleDelete}
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Delete Champion
            </button>
          </div>
        )}
      </div>
      </div>

      {/* Skins Section */}
      <div className="container">
        <h2>🎨 Skins Gallery</h2>
        <div className="skins-scroll">
          {skins.map((skin) => (
            <div key={skin.id} className="skin-card">
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${getRiotName(
                  champ.name
                )}_${skin.num}.jpg`}
                className="skin-img"
                alt={skin.name}
              />
              <div className="skin-name">
                {skin.name === "default" ? "Base Skin" : skin.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container">
        <ChatSection key={champ.name} championName={champ.name} />
      </div>
    
       {isEditOpen && (
        <EditChampionModal 
          champion={champ} 
          onClose={() => setIsEditOpen(false)} 
          onChampionUpdated={() => window.location.reload()} 
        />
      )}
    </div>
  );
}

export { ChampionDetail };