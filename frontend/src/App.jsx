import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/v1/champions/";

// --- COMPONENTS ---

const Navbar = ({ onSearch }) => (
  <nav className="navbar">
    <Link to="/" style={{ textDecoration: "none" }}>
      <h1>⚡ LeagueStats.gg</h1>
    </Link>
    <input
      className="search-bar"
      placeholder="Search Champion..."
      onChange={(e) => onSearch(e.target.value)}
    />
  </nav>
);

const RoleFilter = ({ current, onSelect }) => (
  <div className="filters">
    {["ALL", "TOP", "JUNGLE", "MID", "ADC", "SUPPORT"].map((role) => (
      <button
        key={role}
        className={`role-btn ${current === role ? "active" : ""}`}
        onClick={() => onSelect(role)}
      >
        {role}
      </button>
    ))}
  </div>
);

// --- PAGES ---

function HomePage({ searchTerm }) {
  const [champions, setChampions] = useState([]);
  const [role, setRole] = useState("ALL");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchChamps = async () => {
      // Use Backend Filtering if specific role selected
      const params = { limit: 200 };
      if (role !== "ALL") params.role = role;

      const res = await axios.get(API_URL, { params });
      setChampions(res.data);
    };
    fetchChamps();
  }, [role]);

  // Client-side search filtering
  const filtered = champions.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <RoleFilter current={role} onSelect={setRole} />

      <table className="stats-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Champion</th>
            <th>Tier</th>
            <th>Win Rate</th>
            <th>Pick Rate</th>
            <th>Ban Rate</th>
            <th>KDA</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((champ, idx) => (
            <tr
              key={champ.id}
              onClick={() => navigate(`/champion/${champ.id}`)}
            >
              <td style={{ color: "#999" }}>{idx + 1}</td>
              <td>
                <div className="champ-cell">
                  <img
                    src={champ.image_url}
                    className="table-img"
                    alt={champ.name}
                  />
                  <span>{champ.name}</span>
                </div>
              </td>
              <td>
                <span className="tier-badge">{champ.tier}</span>
              </td>
              <td className={champ.win_rate >= 50 ? "text-green" : "text-red"}>
                {champ.win_rate}%
              </td>
              <td>{champ.pick_rate}%</td>
              <td>{champ.ban_rate}%</td>
              <td>{champ.kda}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChampionDetail() {
  const { id } = useParams();
  const [champ, setChamp] = useState(null);
  const [skins, setSkins] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      // 1. Fetch our DB stats
      const res = await axios.get(`${API_URL}${id}`);
      setChamp(res.data);

      // 2. Fetch Skins from Riot DataDragon (Frontend Side)
      try {
        // Clean name for URL (e.g. "Lee Sin" -> "LeeSin")
        const cleanName = res.data.name.replace(/[' .]/g, "");
        const ddragonRes = await axios.get(
          `https://ddragon.leagueoflegends.com/cdn/14.1.1/data/en_US/champion/${cleanName}.json`
        );
        const skinData = ddragonRes.data.data[cleanName].skins;
        setSkins(skinData);
      } catch (e) {
        console.warn("Could not load skins", e);
      }
    };
    loadData();
  }, [id]);

  if (!champ) return <div className="container">Loading...</div>;

  return (
    <div>
      {/* Hero Header */}
      <div className="hero">
        <img
          src={`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champ.name.replace(
            /[' .]/g,
            ""
          )}_0.jpg`}
          className="hero-bg"
          alt="bg"
        />
        <div className="hero-content">
          <img src={champ.image_url} className="hero-avatar" alt="avatar" />
          <div className="champ-title">
            <h1>{champ.name}</h1>
            <span>
              {champ.role} • {champ.champion_class}
            </span>
          </div>
        </div>
      </div>

      <div className="container detail-grid">
        {/* Left Col: Stats */}
        <div className="card">
          <h2>📊 Season Stats</h2>
          <div className="stat-row">
            <span className="stat-label">Win Rate</span>
            <span
              className={`stat-val ${
                champ.win_rate >= 50 ? "text-green" : "text-red"
              }`}
            >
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
        <div className="card">
          <h3>⚙️ Management</h3>
          <p style={{ color: "#888", fontSize: "0.9rem" }}>
            Database ID: {champ.id} <br />
            Score: {champ.score} <br />
            Trend: {champ.trend}
          </p>
          <button
            style={{
              width: "100%",
              padding: "10px",
              background: "#2c2c2f",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "not-allowed",
            }}
            disabled
          >
            Edit Champion (Coming Soon)
          </button>
        </div>
      </div>

      {/* Skins Section */}
      <div className="container">
        <h2>🎨 Skins Gallery</h2>
        <div className="skins-scroll">
          {skins.map((skin) => (
            <div key={skin.id} className="skin-card">
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${champ.name.replace(
                  /[' .]/g,
                  ""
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
    </div>
  );
}

// --- MAIN APP SHELL ---

function App() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <Router>
      <Navbar onSearch={setSearchTerm} />
      <Routes>
        <Route path="/" element={<HomePage searchTerm={searchTerm} />} />
        <Route path="/champion/:id" element={<ChampionDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
