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

const TIER_WEIGHTS = {
  God: 6,
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  Unknown: 0,
};

function HomePage({ searchTerm }) {
  const [champions, setChampions] = useState([]);
  const [role, setRole] = useState("ALL");

  // 2. Sorting State: Default to sorting by Tier (Best to Worst)
  const [sortConfig, setSortConfig] = useState({
    key: "tier",
    direction: "desc",
  });

  const navigate = useNavigate();

  // 3. Fetch Data
  useEffect(() => {
    const fetchChamps = async () => {
      // Fetch 1000 items so we have the full list for client-side sorting
      const params = { limit: 1000 };
      if (role !== "ALL") params.role = role;

      try {
        const res = await axios.get(API_URL, { params });
        setChampions(res.data);
      } catch (err) {
        console.error("Error fetching champions:", err);
      }
    };
    fetchChamps();
  }, [role]);

  // 4. Handle Column Click
  const requestSort = (key) => {
    let direction = "desc";
    // If clicking the same column twice, flip the direction
    if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  // 5. Helper for Arrow Icon
  const getSortIcon = (name) => {
    if (sortConfig.key !== name) return null;
    return sortConfig.direction === "asc" ? " ▲" : " ▼";
  };

  // 6. The Logic: Filter -> Sort
  const processedData = [...champions]
    // Step A: Filter by Search Term
    .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
    // Step B: Sort by Config
    .sort((a, b) => {
      if (!sortConfig.key) return 0;

      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      // Special handling for Tiers (God > S > A...)
      if (sortConfig.key === "tier") {
        valA = TIER_WEIGHTS[valA] || 0;
        valB = TIER_WEIGHTS[valB] || 0;
      }

      if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
      if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  return (
    <div className="container">
      <RoleFilter current={role} onSelect={setRole} />

      <table className="stats-table">
        <thead>
          <tr>
            <th>Rank</th>
            {/* Clickable Headers */}
            <th onClick={() => requestSort("name")}>
              Champion {getSortIcon("name")}
            </th>
            <th onClick={() => requestSort("tier")}>
              Tier {getSortIcon("tier")}
            </th>
            <th onClick={() => requestSort("win_rate")}>
              Win Rate {getSortIcon("win_rate")}
            </th>
            <th onClick={() => requestSort("pick_rate")}>
              Pick Rate {getSortIcon("pick_rate")}
            </th>
            <th onClick={() => requestSort("ban_rate")}>
              Ban Rate {getSortIcon("ban_rate")}
            </th>
            <th onClick={() => requestSort("kda")}>KDA {getSortIcon("kda")}</th>
          </tr>
        </thead>
        <tbody>
          {processedData.map((champ, idx) => (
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
