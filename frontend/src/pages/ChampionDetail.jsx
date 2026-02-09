import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getChampionById, deleteChampion, getChampionRecommendations } from "../api/champions";
import { getChampionSkins, getRiotName, getRunes, getSummonerSpells, getItems, getLatestVersion } from "../api/riot";
import { EditChampionModal, ChatSection, useToast } from "../components";

function ChampionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [champ, setChamp] = useState(null);
  const [skins, setSkins] = useState([]);
  const [recs, setRecs] = useState(null);
  const [masterData, setMasterData] = useState({ runes: [], spells: {}, items: {}, version: "15.1.1" });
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

      // 3. Fetch Recommendations
      const recommendationData = await getChampionRecommendations(id);
      setRecs(recommendationData);

      // 4. Fetch Master Data for icons/names
      const [runes, spells, items, version] = await Promise.all([
        getRunes(),
        getSummonerSpells(),
        getItems(),
        getLatestVersion()
      ]);
      
      setMasterData({ runes, spells, items, version });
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

      {/* Recommendations Section */}
      {recs && (
        <div className="container" style={{ marginTop: "40px" }}>
          <h2>🛡️ Recommended Build</h2>
          
           {/* Recommendations Content */}
          <div className="recommendations-container" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Top Row: Spells & Items */}
            <div className="recommendations-top-row">
              {/* Spells Card */}
              <div className="card recommendation-card spells-card">
                <h3>Summoner Spells</h3>
                <div className="spells-display">
                  {recs.spells.map(sid => {
                    const spellKey = Object.keys(masterData.spells).find(k => parseInt(masterData.spells[k].key) === sid);
                    const spell = masterData.spells[spellKey];
                    return spell ? (
                      <div key={sid} className="spell-item has-tooltip" data-tooltip={spell.name}>
                        <img src={`https://ddragon.leagueoflegends.com/cdn/${masterData.version || '15.1.1'}/img/spell/${spell.image.full}`} alt={spell.name} />
                        <span>{spell.name}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              {/* Items Card */}
              <div className="card recommendation-card items-card">
                <h3>Items</h3>
                <div className="items-row-container">
                  <div className="items-section">
                    <h4>Starting</h4>
                    <div className="items-list">
                      {recs.items.starting.map(iid => (
                        <div key={iid} className="item-wrapper has-tooltip" data-tooltip={masterData.items[iid]?.name || iid}>
                          <img src={`https://ddragon.leagueoflegends.com/cdn/${masterData.version || '15.1.1'}/img/item/${iid}.png`} alt="item" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="items-section">
                    <h4>Core Build</h4>
                    <div className="items-list">
                      {recs.items.core.map(iid => (
                        <div key={iid} className="item-wrapper has-tooltip" data-tooltip={masterData.items[iid]?.name || iid}>
                           <img src={`https://ddragon.leagueoflegends.com/cdn/${masterData.version || '15.1.1'}/img/item/${iid}.png`} alt="item" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Runes (Full Width) */}
            <div className="card recommendation-card runes-card full-width">
              <h3>Runes</h3>
              <div className="runes-display" style={{ display: 'flex', gap: '60px', justifyContent: 'center', padding: '20px' }}>
                {/* Primary Path */}
                <div className="rune-path-container">
                  {(() => {
                    const primaryPath = masterData.runes.find(r => r.id === recs.runes.primary.id);
                    if (!primaryPath) return null;
                    
                    return (
                      <div className="rune-tree primary-tree">
                        {/* Header: Path Component */}
                        <div className="rune-path-header" style={{ marginBottom: '15px',textAlign: 'center' }}>
                          <img 
                            src={`https://ddragon.leagueoflegends.com/cdn/img/${primaryPath.icon}`} 
                            alt={primaryPath.name}
                            title={primaryPath.name}
                            style={{ width: '32px', height: '32px' }}
                          />
                          <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--accent)' }}>{primaryPath.name}</div>
                        </div>

                        {/* Slots */}
                        {primaryPath.slots.map((slot, slotIdx) => (
                          <div key={slotIdx} className="rune-row">
                            {slot.runes.map(rune => {
                              const isSelected = recs.runes.primary.selections.includes(rune.id);
                              // Special case: Keystones are in slot 0.
                              const isKeystone = slotIdx === 0;
                              return (
                                <div 
                                  key={rune.id} 
                                  className={`rune-item ${isSelected ? 'active' : 'dimmed'} ${isKeystone ? 'keystone' : ''} has-tooltip`}
                                  data-tooltip={rune.name}
                                >
                                  <img 
                                    src={`https://ddragon.leagueoflegends.com/cdn/img/${rune.icon}`} 
                                    alt={rune.name}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Secondary Path */}
                <div className="rune-path-container">
                  {(() => {
                    const secondaryPath = masterData.runes.find(r => r.id === recs.runes.secondary.id);
                    if (!secondaryPath) return null;

                    return (
                      <div className="rune-tree secondary-tree">
                         {/* Header: Path Component */}
                         <div className="rune-path-header" style={{ marginBottom: '15px', textAlign: 'center' }}>
                          <img 
                            src={`https://ddragon.leagueoflegends.com/cdn/img/${secondaryPath.icon}`} 
                            alt={secondaryPath.name}
                            title={secondaryPath.name}
                            style={{ width: '24px', height: '24px' }}
                          />
                          <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>{secondaryPath.name}</div>
                        </div>

                        {/* Secondary slots */}
                        {secondaryPath.slots.slice(1).map((slot, slotIdx) => (
                          <div key={slotIdx} className="rune-row">
                            {slot.runes.map(rune => {
                              const isSelected = recs.runes.secondary.selections.includes(rune.id);
                              return (
                                <div 
                                  key={rune.id} 
                                  className={`rune-item ${isSelected ? 'active' : 'dimmed'} has-tooltip`}
                                  data-tooltip={rune.name}
                                >
                                  <img 
                                    src={`https://ddragon.leagueoflegends.com/cdn/img/${rune.icon}`} 
                                    alt={rune.name}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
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